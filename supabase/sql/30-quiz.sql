-- 30-quiz.sql · Quiz do IDE (estilo Kahoot): perguntas de futsal e futebol, pontos por acerto e rapidez, ranking.
-- Só atletas com matrícula aprovada (o próprio atleta ou o responsável) jogam. A resposta certa fica só no banco:
-- o site nunca recebe o gabarito antes de responder, e os pontos são calculados aqui.
-- Rode DEPOIS do 29. Pode rodar mais de uma vez. Não apaga dados.

create table if not exists public.quiz_perguntas (
  id serial primary key,
  pergunta text not null unique,
  opcoes text[] not null check (array_length(opcoes,1) between 2 and 4),
  correta int not null check (correta >= 0),
  tema text not null default 'Futebol',
  ativo boolean not null default true
);
create table if not exists public.quiz_partidas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  matricula_id uuid not null references public.matriculas(id) on delete cascade,
  perguntas int[] not null,
  pontos int not null default 0,
  acertos int not null default 0,
  sequencia int not null default 0,
  ultima timestamptz not null default now(),
  inicio timestamptz not null default now(),
  fim timestamptz
);
create index if not exists quiz_partidas_mat_idx on public.quiz_partidas(matricula_id);
create table if not exists public.quiz_respostas (
  partida_id uuid not null references public.quiz_partidas(id) on delete cascade,
  pergunta_id int not null references public.quiz_perguntas(id) on delete cascade,
  opcao int, ms int,
  acertou boolean not null,
  pontos int not null,
  criado timestamptz not null default now(),
  primary key (partida_id, pergunta_id)
);
alter table public.quiz_perguntas enable row level security;
alter table public.quiz_partidas enable row level security;
alter table public.quiz_respostas enable row level security;

-- perguntas (com o gabarito): só o administrador lê e edita direto
drop policy if exists "quiz perguntas: admin" on public.quiz_perguntas;
create policy "quiz perguntas: admin" on public.quiz_perguntas for all
  using (public.tem_papel(array['admin'])) with check (public.tem_papel(array['admin']));
-- partidas e respostas: cada um lê as suas; a equipe lê todas. Gravar, só pelas funções abaixo.
drop policy if exists "quiz partidas: le" on public.quiz_partidas;
create policy "quiz partidas: le" on public.quiz_partidas for select
  using (user_id = auth.uid() or public.tem_papel(array['admin','treinador']));
drop policy if exists "quiz respostas: le" on public.quiz_respostas;
create policy "quiz respostas: le" on public.quiz_respostas for select using (
  exists (select 1 from public.quiz_partidas p where p.id = quiz_respostas.partida_id
          and (p.user_id = auth.uid() or public.tem_papel(array['admin','treinador']))));
grant select, insert, update, delete on public.quiz_perguntas to authenticated;
grant usage, select on sequence public.quiz_perguntas_id_seq to authenticated;
grant select on public.quiz_partidas, public.quiz_respostas to authenticated;

-- matrícula aprovada do próprio usuário (atleta ou responsável)
create or replace function public.quiz_minha_matricula(p_matricula uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.matriculas
  where id = p_matricula and status = 'Aprovada' and (dono = auth.uid() or atleta_user = auth.uid())
$$;

-- começa uma partida com 10 perguntas sorteadas (sem o gabarito)
create or replace function public.quiz_iniciar(p_matricula uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ids int[]; v_id uuid;
begin
  if auth.uid() is null or public.quiz_minha_matricula(p_matricula) is null then
    raise exception 'O quiz é só para atletas com matrícula aprovada.';
  end if;
  if (select count(*) from public.quiz_partidas where matricula_id = p_matricula and inicio > now() - interval '1 day') >= 20 then
    raise exception 'Limite de 20 partidas por dia. Volte amanhã!';
  end if;
  select array_agg(id) into v_ids from (select id from public.quiz_perguntas where ativo order by random() limit 10) s;
  if v_ids is null then raise exception 'Ainda não há perguntas cadastradas.'; end if;
  insert into public.quiz_partidas(user_id, matricula_id, perguntas) values (auth.uid(), p_matricula, v_ids) returning id into v_id;
  return jsonb_build_object('partida', v_id, 'perguntas',
    (select jsonb_agg(jsonb_build_object('id', q.id, 'pergunta', q.pergunta, 'opcoes', q.opcoes, 'tema', q.tema)
            order by array_position(v_ids, q.id))
     from public.quiz_perguntas q where q.id = any(v_ids)));
end $$;

-- responde uma pergunta: acerto vale de 500 a 1000 (mais rápido, mais pontos) + 100 por acerto seguido (até 500)
create or replace function public.quiz_responder(p_partida uuid, p_pergunta int, p_opcao int, p_ms int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.quiz_partidas; q public.quiz_perguntas; ok boolean; pts int; seq int; ms int; feitas int;
begin
  select * into p from public.quiz_partidas where id = p_partida and user_id = auth.uid() for update;
  if not found then raise exception 'Partida não encontrada.'; end if;
  if p.fim is not null then raise exception 'Esta partida já terminou.'; end if;
  if not (p_pergunta = any(p.perguntas)) then raise exception 'Pergunta fora desta partida.'; end if;
  if exists (select 1 from public.quiz_respostas where partida_id = p_partida and pergunta_id = p_pergunta) then
    raise exception 'Esta pergunta já foi respondida.';
  end if;
  select * into q from public.quiz_perguntas where id = p_pergunta;
  -- tempo: o informado pelo site, mas nunca muito menor que o medido aqui (descontando a tela de resultado)
  ms := greatest(coalesce(p_ms, 20000), (extract(epoch from now() - p.ultima) * 1000)::int - 6000, 0);
  ms := least(ms, 20000);
  ok := p_opcao is not null and p_opcao = q.correta;
  seq := case when ok then p.sequencia + 1 else 0 end;
  pts := case when ok then 1000 - ms / 40 + least(greatest(seq - 1, 0), 5) * 100 else 0 end;
  insert into public.quiz_respostas(partida_id, pergunta_id, opcao, ms, acertou, pontos) values (p_partida, p_pergunta, p_opcao, ms, ok, pts);
  select count(*) into feitas from public.quiz_respostas where partida_id = p_partida;
  update public.quiz_partidas set pontos = pontos + pts, acertos = acertos + case when ok then 1 else 0 end,
    sequencia = seq, ultima = now(), fim = case when feitas >= array_length(perguntas, 1) then now() else null end
  where id = p_partida returning * into p;
  return jsonb_build_object('acertou', ok, 'correta', q.correta, 'pontos', pts, 'total', p.pontos,
    'acertos', p.acertos, 'sequencia', seq, 'fim', p.fim is not null);
end $$;

-- ranking: melhor partida de cada atleta aprovado (nome + inicial do sobrenome)
create or replace function public.quiz_ranking()
returns table(posicao int, nome text, pontos int, partidas int, meu boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.tem_papel(array['admin','secretaria','treinador','comunicacao'])
          or exists (select 1 from public.matriculas m where m.status = 'Aprovada' and (m.dono = auth.uid() or m.atleta_user = auth.uid()))) then
    raise exception 'O ranking é só para atletas com matrícula aprovada.';
  end if;
  return query
  with melhor as (
    select qp.matricula_id, max(qp.pontos) as pts, count(*) as n
    from public.quiz_partidas qp where qp.fim is not null group by qp.matricula_id)
  select (rank() over (order by b.pts desc))::int,
    case when array_length(regexp_split_to_array(trim(m.nome), '\s+'), 1) > 1
         then split_part(trim(m.nome), ' ', 1) || ' ' ||
              left((regexp_split_to_array(trim(m.nome), '\s+'))[array_length(regexp_split_to_array(trim(m.nome), '\s+'), 1)], 1) || '.'
         else trim(m.nome) end,
    b.pts, b.n::int, (m.dono = auth.uid() or m.atleta_user = auth.uid())
  from melhor b join public.matriculas m on m.id = b.matricula_id
  where m.status = 'Aprovada'
  order by b.pts desc
  limit 100;
end $$;

revoke all on function public.quiz_iniciar(uuid), public.quiz_responder(uuid,int,int,int), public.quiz_ranking(), public.quiz_minha_matricula(uuid) from public, anon;
grant execute on function public.quiz_iniciar(uuid), public.quiz_responder(uuid,int,int,int), public.quiz_ranking(), public.quiz_minha_matricula(uuid) to authenticated;

-- perguntas iniciais (a posição da resposta certa conta a partir de 0)
insert into public.quiz_perguntas(pergunta, opcoes, correta, tema) values
('Quantos jogadores cada time tem em quadra no futsal, contando o goleiro?', array['4','5','6','7'], 1, 'Futsal'),
('Quanto dura cada tempo de uma partida oficial de futsal (com o cronômetro parando)?', array['15 minutos','20 minutos','25 minutos','30 minutos'], 1, 'Futsal'),
('No futsal, a partir de qual falta acumulada no tempo o adversário cobra tiro livre sem barreira?', array['4ª falta','5ª falta','6ª falta','10ª falta'], 2, 'Futsal'),
('No futsal, quantos segundos o goleiro pode ficar com a bola controlada na sua metade da quadra?', array['4 segundos','6 segundos','8 segundos','10 segundos'], 0, 'Futsal'),
('Como a bola volta ao jogo no futsal quando sai pela linha lateral?', array['Arremesso com as mãos','Tiro lateral com os pés','Bola ao chão','Tiro de meta'], 1, 'Futsal'),
('Quantas substituições um time pode fazer numa partida de futsal?', array['3','5','7','Ilimitadas'], 3, 'Futsal'),
('Comparada à bola de futebol de campo, a bola de futsal é...', array['Maior e mais leve','Menor e quica menos','Igual','Maior e quica mais'], 1, 'Futsal'),
('Qual brasileiro é considerado um dos maiores jogadores de futsal da história?', array['Falcão','Cafu','Kaká','Roberto Carlos'], 0, 'Futsal'),
('Quantos pedidos de tempo (time-out) cada time tem por período no futsal?', array['Nenhum','1','2','3'], 1, 'Futsal'),
('No futsal, a marca do pênalti fica a quantos metros do gol?', array['6 metros','8 metros','10 metros','11 metros'], 0, 'Futsal'),
('No futsal, o tiro livre sem barreira (a partir da 6ª falta) é cobrado de qual distância?', array['6 metros','8 metros','10 metros','12 metros'], 2, 'Futsal'),
('Quantos árbitros apitam o jogo dentro da quadra numa partida oficial de futsal?', array['1','2','3','4'], 1, 'Futsal'),
('Qual seleção tem mais títulos da Copa do Mundo de Futsal da FIFA?', array['Espanha','Argentina','Brasil','Portugal'], 2, 'Futsal'),
('No futsal, quanto tempo o jogador tem para cobrar lateral, escanteio ou falta?', array['4 segundos','6 segundos','10 segundos','Não há limite'], 0, 'Futsal'),
('No futsal, o goleiro pode fazer gol jogando a bola com a mão direto no gol adversário?', array['Sim','Não','Só no segundo tempo','Só na prorrogação'], 1, 'Futsal'),
('Com menos de quantos jogadores em quadra uma partida de futsal não pode continuar?', array['2','3','4','5'], 1, 'Futsal'),
('Quantos jogadores cada time tem em campo no futebol, contando o goleiro?', array['9','10','11','12'], 2, 'Futebol'),
('Quanto dura cada tempo de um jogo de futebol profissional?', array['30 minutos','40 minutos','45 minutos','50 minutos'], 2, 'Futebol'),
('Qual país tem mais títulos da Copa do Mundo de futebol masculino?', array['Alemanha','Itália','Argentina','Brasil'], 3, 'Futebol'),
('Em que ano o Brasil ganhou a sua primeira Copa do Mundo?', array['1950','1958','1962','1970'], 1, 'Futebol'),
('O que significa o cartão vermelho?', array['Advertência','Expulsão','Pênalti','Fim do jogo'], 1, 'Futebol'),
('Quantos cartões amarelos na mesma partida fazem o jogador ser expulso?', array['1','2','3','4'], 1, 'Futebol'),
('No futebol de campo, a marca do pênalti fica a quantos metros do gol?', array['9 metros','10 metros','11 metros','12 metros'], 2, 'Futebol'),
('Qual jogador ficou conhecido como o "Rei do Futebol"?', array['Pelé','Maradona','Zico','Garrincha'], 0, 'Futebol'),
('Qual jogador pode tocar a bola com as mãos dentro da própria área?', array['O capitão','O zagueiro','O goleiro','Nenhum'], 2, 'Futebol'),
('Em qual destas jogadas NÃO existe impedimento?', array['Passe para frente','Cobrança de falta','Arremesso lateral','Rebote do goleiro'], 2, 'Futebol'),
('Quantas substituições cada time pode fazer num jogo oficial de futebol hoje?', array['3','4','5','Ilimitadas'], 2, 'Futebol'),
('Qual seleção ganhou a Copa do Mundo de 2022?', array['França','Brasil','Argentina','Croácia'], 2, 'Futebol'),
('Em qual país foi a Copa do Mundo de 2014?', array['África do Sul','Brasil','Rússia','Alemanha'], 1, 'Futebol'),
('Qual jogadora brasileira foi eleita seis vezes a melhor do mundo pela FIFA?', array['Formiga','Cristiane','Marta','Debinha'], 2, 'Futebol'),
('A bola sai pela linha de fundo depois de tocar por último num defensor. O que é marcado?', array['Tiro de meta','Escanteio','Lateral','Bola ao chão'], 1, 'Futebol'),
('A bola sai pela linha de fundo depois de tocar por último num atacante. O que é marcado?', array['Tiro de meta','Escanteio','Pênalti','Lateral'], 0, 'Futebol'),
('Quanto dura cada tempo da prorrogação no futebol?', array['10 minutos','15 minutos','20 minutos','30 minutos'], 1, 'Futebol'),
('O que é o VAR?', array['Um tipo de chute','O árbitro de vídeo','Uma tática de jogo','O placar eletrônico'], 1, 'Futebol'),
('Em que ano o Brasil conquistou a sua quinta Copa do Mundo?', array['1994','1998','2002','2006'], 2, 'Futebol'),
('Com menos de quantos jogadores em campo um time de futebol não pode continuar a partida?', array['5','6','7','8'], 2, 'Futebol'),
('Um adversário se machucou e caiu. Qual atitude mostra fair play (jogo limpo)?', array['Continuar o ataque','Chutar a bola para fora','Reclamar com o árbitro','Pedir cartão'], 1, 'Valores do esporte'),
('Por que é importante fazer o aquecimento antes do treino?', array['Para cansar antes do jogo','Para preparar o corpo e evitar lesões','Não é importante','Só para o goleiro'], 1, 'Saúde'),
('O que é melhor beber para se hidratar durante o treino?', array['Refrigerante','Água','Café','Nada'], 1, 'Saúde'),
('Seu time perdeu o jogo. Qual é a atitude certa?', array['Brigar com o juiz','Cumprimentar o adversário','Culpar o colega','Ir embora sem falar nada'], 1, 'Valores do esporte')
on conflict (pergunta) do nothing;

notify pgrst, 'reload schema';

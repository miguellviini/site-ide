-- IDE · foto do topo e álbuns da galeria, tamanhos da loja, inscrições em peneiras/eventos e artilharia.
-- Rode DEPOIS do 33. Pode rodar mais de uma vez. Não apaga dados.

-- 1) Galeria: foto do topo da página inicial e álbuns (filtros da galeria)
alter table public.galeria add column if not exists destaque boolean not null default false;
alter table public.galeria add column if not exists album text;
-- primeira foto do topo: "Rapaziada do sub.11/13 campeões", já publicada na galeria (só se nenhuma foi escolhida)
update public.galeria set destaque = true
 where foto_path = 'galeria/1795718510686-blqa2.jpg' and publicado
   and not exists (select 1 from public.galeria where destaque);

-- 2) Loja: tamanhos disponíveis (para o pedido pelo WhatsApp)
alter table public.loja_produtos add column if not exists tamanhos text;

-- 3) Eventos com inscrição pelo site
alter table public.eventos add column if not exists inscricao_aberta boolean not null default false;
alter table public.eventos add column if not exists vagas int;

-- 4) Inscrições (peneiras, eventos e lista de espera). Qualquer visitante pode ENVIAR; só a equipe LÊ.
create table if not exists public.inscricoes (
  id uuid primary key default gen_random_uuid(),
  evento text not null,
  nome_atleta text not null, nascimento date, categoria text,
  responsavel text not null, whatsapp text not null, obs text,
  consentimento boolean not null default false,
  status text not null default 'nova' check (status in ('nova','contatada','confirmada','cancelada')),
  criado timestamptz default now()
);
alter table public.inscricoes enable row level security;
drop policy if exists "envia inscricao" on public.inscricoes;
create policy "envia inscricao" on public.inscricoes for insert to anon, authenticated
  with check (consentimento and status = 'nova'
              and length(nome_atleta) between 3 and 120 and length(responsavel) between 3 and 120
              and length(regexp_replace(whatsapp, '\D', '', 'g')) between 10 and 13
              and length(evento) <= 160 and coalesce(length(obs), 0) <= 600);
drop policy if exists "equipe inscricoes" on public.inscricoes;
create policy "equipe inscricoes" on public.inscricoes for all
  using (public.tem_papel(array['admin','secretaria','treinador']))
  with check (public.tem_papel(array['admin','secretaria','treinador']));
grant insert on public.inscricoes to anon, authenticated;
grant select, update, delete on public.inscricoes to authenticated;
drop trigger if exists audita on public.inscricoes;
create trigger audita after insert or update or delete on public.inscricoes for each row execute function public.registra_auditoria();

-- 5) Gols por jogo (artilharia). Só a equipe lança; o público vê só o ranking de atletas publicados no elenco.
create table if not exists public.gols (
  id uuid primary key default gen_random_uuid(),
  jogo_id uuid not null references public.jogos(id) on delete cascade,
  atleta_id uuid not null references public.atletas(id) on delete cascade,
  quantidade int not null default 1 check (quantidade between 1 and 30),
  criado timestamptz default now()
);
alter table public.gols enable row level security;
drop policy if exists "equipe gols" on public.gols;
create policy "equipe gols" on public.gols for all
  using (public.tem_papel(array['admin','treinador','comunicacao']))
  with check (public.tem_papel(array['admin','treinador','comunicacao']));
grant select, insert, update, delete on public.gols to authenticated;
drop trigger if exists audita on public.gols;
create trigger audita after insert or update or delete on public.gols for each row execute function public.registra_auditoria();

create or replace function public.artilharia()
returns table(nome text, categoria text, gols bigint) language sql stable security definer set search_path = public as
$$ select trim(a.nome_publico), c.nome, sum(g.quantidade)
     from public.gols g
     join public.atletas a on a.id = g.atleta_id and a.publicado
     join public.jogos j on j.id = g.jogo_id and j.publicado
     left join public.categorias c on c.id = a.categoria_id
    group by a.id, a.nome_publico, c.nome
    order by 3 desc, 1
    limit 20 $$;
grant execute on function public.artilharia() to anon, authenticated;

notify pgrst, 'reload schema';

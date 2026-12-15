-- IDE · revelações do projeto e lista de materiais para doação; corrige digitação dos textos de treino.
-- Rode DEPOIS do 32. Pode rodar mais de uma vez. Não apaga dados.

-- 1) Revelações: atletas que saíram do IDE para clubes maiores
create table if not exists public.revelacoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null, clube text, ano int, texto text, foto_path text,
  publicado boolean not null default true, criado timestamptz default now()
);
alter table public.revelacoes enable row level security;
drop policy if exists "pub revelacoes" on public.revelacoes;
create policy "pub revelacoes" on public.revelacoes for select using (publicado or public.tem_papel(array['admin','comunicacao']));
drop policy if exists "esc revelacoes" on public.revelacoes;
create policy "esc revelacoes" on public.revelacoes for all using (public.tem_papel(array['admin','comunicacao'])) with check (public.tem_papel(array['admin','comunicacao']));
grant select on public.revelacoes to anon, authenticated;
grant insert, update, delete on public.revelacoes to authenticated;
drop trigger if exists audita on public.revelacoes;
create trigger audita after insert or update or delete on public.revelacoes for each row execute function public.registra_auditoria();

-- primeira revelação, tirada do texto "Nossa história" do próprio site (só entra se ainda não existir)
insert into public.revelacoes (nome, clube, texto)
select 'Gustavo "Pingo"', 'Atlético Mineiro',
       'Começou no Instituto DF Entorno e conquistou a oportunidade de chegar ao Atlético Mineiro: a prova de que o talento, com incentivo e oportunidade, vai longe.'
where not exists (select 1 from public.revelacoes where nome ilike '%Pingo%');

-- 2) Materiais que o IDE precisa (bolas, chuteiras, coletes...)
create table if not exists public.necessidades (
  id uuid primary key default gen_random_uuid(),
  item text not null, detalhe text, prioridade text check (prioridade in ('Urgente','Importante','Bem-vindo')),
  publicado boolean not null default true, criado timestamptz default now()
);
alter table public.necessidades enable row level security;
drop policy if exists "pub necessidades" on public.necessidades;
create policy "pub necessidades" on public.necessidades for select using (publicado or public.tem_papel(array['admin','comunicacao','financeiro']));
drop policy if exists "esc necessidades" on public.necessidades;
create policy "esc necessidades" on public.necessidades for all using (public.tem_papel(array['admin','comunicacao','financeiro'])) with check (public.tem_papel(array['admin','comunicacao','financeiro']));
grant select on public.necessidades to anon, authenticated;
grant insert, update, delete on public.necessidades to authenticated;
drop trigger if exists audita on public.necessidades;
create trigger audita after insert or update or delete on public.necessidades for each row execute function public.registra_auditoria();

-- 3) Digitação dos textos de treino (mantém os horários que já estavam)
update public.site_textos set texto = 'Arena Ribamar, a partir das 18h40, com encerramento às 22h00. Às quintas-feiras, no Ginásio Leão, das 18h40 às 21h30. Mais informações na página Treinos e valores.', atualizado = now()
 where chave = 'treino_home' and texto like '%18h40com%';
update public.site_textos set texto = 'Início às 18h40, encerramento às 21h40.', atualizado = now()
 where chave = 'info_horario' and texto = 'Início às 18.40h, encerramento às 21h.40';
update public.site_textos set texto = 'Pague pelo Pix na aba Pagamentos e envie o comprovante ao IDE.', atualizado = now()
 where chave = 'info_mensal' and texto ilike 'informações na área de treino e valores%';
update public.site_textos set texto = 'Veja os itens e os valores na Loja do IDE.', atualizado = now()
 where chave = 'info_unif' and texto ilike 'mais Informações na loja do IDE%';

notify pgrst, 'reload schema';

-- IDE · voluntários, tabela de classificação dos campeonatos e fotos escolhidas para o topo.
-- Rode DEPOIS do 37. Pode rodar mais de uma vez. Não apaga dados.

-- 1) Seja voluntário. Qualquer visitante pode ENVIAR; só a equipe LÊ.
create table if not exists public.voluntarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null, whatsapp text not null, email text,
  area text not null, disponibilidade text, mensagem text,
  consentimento boolean not null default false,
  status text not null default 'novo' check (status in ('novo','contatado','ativo','arquivado')),
  criado timestamptz default now()
);
alter table public.voluntarios enable row level security;
drop policy if exists "envia voluntario" on public.voluntarios;
create policy "envia voluntario" on public.voluntarios for insert to anon, authenticated
  with check (consentimento and status = 'novo'
              and length(nome) between 3 and 120
              and length(regexp_replace(whatsapp, '\D', '', 'g')) between 10 and 13
              and length(area) between 2 and 80
              and coalesce(length(email), 0) <= 120
              and coalesce(length(disponibilidade), 0) <= 160
              and coalesce(length(mensagem), 0) <= 600);
drop policy if exists "equipe voluntarios" on public.voluntarios;
create policy "equipe voluntarios" on public.voluntarios for all
  using (public.tem_papel(array['admin','secretaria','comunicacao']))
  with check (public.tem_papel(array['admin','secretaria','comunicacao']));
grant insert on public.voluntarios to anon, authenticated;
grant select, update, delete on public.voluntarios to authenticated;
drop trigger if exists audita on public.voluntarios;
create trigger audita after insert or update or delete on public.voluntarios for each row execute function public.registra_auditoria();

-- 2) Tabela de classificação dos campeonatos (preenchida pelo painel).
create table if not exists public.classificacao (
  id uuid primary key default gen_random_uuid(),
  competicao text not null, equipe text not null,
  posicao int, pontos int default 0, jogos int default 0,
  vitorias int default 0, empates int default 0, derrotas int default 0,
  gols_pro int default 0, gols_contra int default 0,
  eh_ide boolean not null default false,
  publicado boolean not null default false,
  criado timestamptz default now()
);
alter table public.classificacao enable row level security;
drop policy if exists "pub classificacao" on public.classificacao;
create policy "pub classificacao" on public.classificacao for select
  using (publicado or public.tem_papel(array['admin','comunicacao','treinador']));
drop policy if exists "esc classificacao" on public.classificacao;
create policy "esc classificacao" on public.classificacao for all
  using (public.tem_papel(array['admin','comunicacao','treinador']))
  with check (public.tem_papel(array['admin','comunicacao','treinador']));
grant select on public.classificacao to anon, authenticated;
grant insert, update, delete on public.classificacao to authenticated;
drop trigger if exists audita on public.classificacao;
create trigger audita after insert or update or delete on public.classificacao for each row execute function public.registra_auditoria();

-- 3) Fotos do topo: só as escolhidas, nesta ordem, depois da foto principal.
alter table public.galeria add column if not exists topo_ordem int;
-- A foto do Sub 11 com o troféu entra pelo Painel ADM (Galeria) com "Ordem no topo" = 2.
update public.galeria g set topo_ordem = v.o
  from (values ('galeria/1795474720007-2.jpg', 1),
               ('galeria/1795611101813-f3e5l.jpg', 3), ('galeria/1795719543109-p55e8.jpg', 4),
               ('galeria/1795474719107-1.jpg', 5), ('galeria/1795474722402-4.jpg', 6)) as v(p, o)
  where g.foto_path = v.p;

notify pgrst, 'reload schema';

-- 29-chamada-atletas.sql · a chamada passa a incluir também os atletas cadastrados na aba Atletas
-- (mesmo os que não vieram de uma matrícula). Rode DEPOIS do 28. Pode rodar mais de uma vez. Não apaga dados.

alter table public.presencas add column if not exists atleta_id uuid references public.atletas(id) on delete cascade;
alter table public.presencas alter column matricula_id drop not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'presencas_chamada_atleta_key') then
    alter table public.presencas add constraint presencas_chamada_atleta_key unique (chamada_id, atleta_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'presencas_quem_chk') then
    alter table public.presencas add constraint presencas_quem_chk check (matricula_id is not null or atleta_id is not null);
  end if;
end $$;
create index if not exists presencas_atleta_idx on public.presencas(atleta_id);

notify pgrst, 'reload schema';

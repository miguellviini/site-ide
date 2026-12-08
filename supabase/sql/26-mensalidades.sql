-- IDE · contribuição mensal dos atletas aprovados: cobrança do mês, comprovante enviado pelo site,
-- conferência do financeiro, recibo numerado e entrada automática no caixa. Rode DEPOIS do 25. Pode rodar mais de uma vez. Não apaga dados.

-- valor e dia de vencimento (editáveis no painel Financeiro)
alter table public.config_pagamentos add column if not exists mensal_valor numeric(12,2) not null default 35;
alter table public.config_pagamentos add column if not exists mensal_dia int not null default 15;

create sequence if not exists public.recibo_seq;
create table if not exists public.mensalidades (
  id uuid primary key default gen_random_uuid(),
  matricula_id uuid not null references public.matriculas(id) on delete cascade,
  competencia date not null,                 -- sempre o dia 1 do mês
  valor numeric(12,2) not null,
  vencimento date not null,
  status text not null default 'pendente' check (status in ('pendente','enviado','pago','isento')),
  comprovante_path text, enviado_em timestamptz,
  pago_em timestamptz, confirmado_por uuid, recibo_num int,
  lembrete_em timestamptz, obs text,
  criado timestamptz default now(),
  unique (matricula_id, competencia)
);
create index if not exists mensalidades_comp_idx on public.mensalidades(competencia);
alter table public.lancamentos add column if not exists mensalidade_id uuid references public.mensalidades(id) on delete set null;
alter table public.mensalidades enable row level security;

drop policy if exists "mensal: financeiro" on public.mensalidades;
create policy "mensal: financeiro" on public.mensalidades for all
  using (public.tem_papel(array['admin','financeiro'])) with check (public.tem_papel(array['admin','financeiro']));
drop policy if exists "mensal: dono le" on public.mensalidades;
create policy "mensal: dono le" on public.mensalidades for select using (
  exists (select 1 from public.matriculas m where m.id = mensalidades.matricula_id
          and (m.dono = auth.uid() or m.atleta_user = auth.uid())));

-- cria a cobrança do mês para quem está com matrícula aprovada (a equipe gera para todos; o responsável, só para os seus)
create or replace function public.gerar_mensalidades(p_comp date default null)
returns int language plpgsql security definer set search_path = public as $$
declare c date := date_trunc('month', coalesce(p_comp, (now() at time zone 'America/Sao_Paulo')::date))::date;
        v numeric; d int; n int; staff boolean := public.tem_papel(array['admin','financeiro']);
begin
  if auth.uid() is null then return 0; end if;
  select coalesce(mensal_valor,35), coalesce(mensal_dia,15) into v, d from public.config_pagamentos where id = 1;
  v := coalesce(v,35); d := least(greatest(coalesce(d,15),1),28);
  insert into public.mensalidades(matricula_id, competencia, valor, vencimento)
  select m.id, c, v, c + (d - 1)
    from public.matriculas m
   where m.status = 'Aprovada' and (staff or m.dono = auth.uid() or m.atleta_user = auth.uid())
  on conflict (matricula_id, competencia) do nothing;
  get diagnostics n = row_count; return n;
end $$;

-- o responsável (ou o atleta) registra o comprovante enviado
create or replace function public.enviar_comprovante(p_id uuid, p_path text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_path is null or split_part(p_path, '/', 1) <> auth.uid()::text then raise exception 'arquivo inválido'; end if;
  update public.mensalidades x set comprovante_path = p_path, enviado_em = now(), status = 'enviado'
   where x.id = p_id and x.status in ('pendente','enviado')
     and exists (select 1 from public.matriculas m where m.id = x.matricula_id and (m.dono = auth.uid() or m.atleta_user = auth.uid()));
  if not found then raise exception 'mensalidade não encontrada ou já paga'; end if;
end $$;

-- o financeiro confirma o pagamento: recibo numerado + entrada no caixa
create or replace function public.confirmar_mensalidade(p_id uuid)
returns int language plpgsql security definer set search_path = public as $$
declare r public.mensalidades; nome text; num int;
begin
  if not public.tem_papel(array['admin','financeiro']) then raise exception 'sem permissão'; end if;
  select * into r from public.mensalidades where id = p_id for update;
  if not found then raise exception 'mensalidade não encontrada'; end if;
  if r.status = 'pago' then return r.recibo_num; end if;
  num := coalesce(r.recibo_num, nextval('public.recibo_seq')::int);
  update public.mensalidades set status = 'pago', pago_em = now(), confirmado_por = auth.uid(), recibo_num = num where id = p_id;
  select m.nome into nome from public.matriculas m where m.id = r.matricula_id;
  insert into public.lancamentos(tipo, descricao, valor, data, mensalidade_id)
  values ('entrada', 'Mensalidade ' || to_char(r.competencia, 'MM/YYYY') || ' - ' || coalesce(nome,'atleta'), r.valor,
          (now() at time zone 'America/Sao_Paulo')::date, p_id);
  return num;
end $$;

-- desfaz a confirmação (tira a entrada do caixa; o número do recibo fica guardado)
create or replace function public.desfazer_mensalidade(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.tem_papel(array['admin','financeiro']) then raise exception 'sem permissão'; end if;
  delete from public.lancamentos where mensalidade_id = p_id;
  update public.mensalidades set status = case when comprovante_path is null then 'pendente' else 'enviado' end,
         pago_em = null, confirmado_por = null where id = p_id;
end $$;

-- o financeiro vê os comprovantes das mensalidades
drop policy if exists "docs: financeiro le comprovantes" on storage.objects;
create policy "docs: financeiro le comprovantes" on storage.objects for select using (
  bucket_id = 'documentos' and public.tem_papel(array['admin','financeiro']) and name like '%/mensal-%');

grant select, insert, update, delete on public.mensalidades to authenticated;
grant usage on sequence public.recibo_seq to authenticated;
grant execute on function public.gerar_mensalidades(date), public.enviar_comprovante(uuid, text),
  public.confirmar_mensalidade(uuid), public.desfazer_mensalidade(uuid) to authenticated;

drop trigger if exists audita on public.mensalidades;
create trigger audita after insert or update or delete on public.mensalidades for each row execute function public.registra_auditoria();
notify pgrst, 'reload schema';

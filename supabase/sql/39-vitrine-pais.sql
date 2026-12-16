-- IDE · Vitrine dos pais: negócios das famílias do IDE divulgados no site.
-- Pais e mães com matrícula cadastram o próprio negócio pela Área do atleta (entra como "aguardando aprovação");
-- a equipe (admin e comunicação) aprova, edita ou cadastra direto pelo Painel ADM.
-- Rode DEPOIS do 38. Pode rodar mais de uma vez. Não apaga dados.

create table if not exists public.vitrine (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null default 'Outros',
  descricao text,
  responsavel text,
  whatsapp text,
  instagram text,
  bairro text,
  foto_path text,
  dono uuid references auth.users(id) on delete set null,
  publicado boolean not null default false,
  criado timestamptz default now(),
  atualizado timestamptz default now()
);
alter table public.vitrine enable row level security;

-- quem pode cadastrar: responsável com pelo menos uma matrícula na conta
create or replace function public.tem_matricula() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.matriculas where dono = auth.uid())
$$;
grant execute on function public.tem_matricula() to authenticated;

drop policy if exists "vitrine: publico ve" on public.vitrine;
create policy "vitrine: publico ve" on public.vitrine for select
  using (publicado or dono = auth.uid() or public.tem_papel(array['admin','comunicacao']));

drop policy if exists "vitrine: pais cadastram" on public.vitrine;
create policy "vitrine: pais cadastram" on public.vitrine for insert to authenticated
  with check (dono = auth.uid() and not publicado and public.tem_matricula()
              and length(nome) between 2 and 80
              and coalesce(length(descricao), 0) <= 400
              and coalesce(length(whatsapp), 0) <= 20
              and coalesce(length(instagram), 0) <= 80
              and coalesce(length(bairro), 0) <= 80
              and coalesce(length(responsavel), 0) <= 80
              and (foto_path is null or foto_path like 'vitrine/' || auth.uid()::text || '/%'));

-- o pai pode editar o que é dele; toda edição volta para aprovação
drop policy if exists "vitrine: pais editam" on public.vitrine;
create policy "vitrine: pais editam" on public.vitrine for update to authenticated
  using (dono = auth.uid())
  with check (dono = auth.uid() and not publicado
              and length(nome) between 2 and 80
              and coalesce(length(descricao), 0) <= 400
              and (foto_path is null or foto_path like 'vitrine/' || auth.uid()::text || '/%'));

drop policy if exists "vitrine: pais apagam" on public.vitrine;
create policy "vitrine: pais apagam" on public.vitrine for delete to authenticated
  using (dono = auth.uid());

drop policy if exists "vitrine: equipe" on public.vitrine;
create policy "vitrine: equipe" on public.vitrine for all
  using (public.tem_papel(array['admin','comunicacao']))
  with check (public.tem_papel(array['admin','comunicacao']));

grant select on public.vitrine to anon, authenticated;
grant insert, update, delete on public.vitrine to authenticated;
drop trigger if exists audita on public.vitrine;
create trigger audita after insert or update or delete on public.vitrine for each row execute function public.registra_auditoria();

-- fotos dos pais: só na pasta vitrine/<id da conta>/ do bucket publico
drop policy if exists "publico: pais enviam vitrine" on storage.objects;
create policy "publico: pais enviam vitrine" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and name like 'vitrine/' || auth.uid()::text || '/%' and public.tem_matricula());
drop policy if exists "publico: pais apagam vitrine" on storage.objects;
create policy "publico: pais apagam vitrine" on storage.objects for delete to authenticated
  using (bucket_id = 'publico' and name like 'vitrine/' || auth.uid()::text || '/%');

notify pgrst, 'reload schema';

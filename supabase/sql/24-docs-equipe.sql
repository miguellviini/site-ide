-- IDE · a equipe (admin e secretaria) pode ADICIONAR e TROCAR documentos de qualquer matrícula (Editar dados > Documentos).
-- Não mexe em nada que já existe. Rode DEPOIS do 22. Pode rodar mais de uma vez.
drop policy if exists "docs: equipe envia" on storage.objects;
create policy "docs: equipe envia" on storage.objects for insert with check (
  bucket_id = 'documentos' and public.tem_papel(array['admin','secretaria']));
drop policy if exists "docs: equipe troca" on storage.objects;
create policy "docs: equipe troca" on storage.objects for update using (
  bucket_id = 'documentos' and public.tem_papel(array['admin','secretaria']));

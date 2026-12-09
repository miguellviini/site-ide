-- 27-area-do-atleta.sql · Área do atleta: o responsável completa e corrige os dados da matrícula pelo site,
-- e a matrícula em andamento fica salva (rascunho) para continuar de onde parou.
-- Rode DEPOIS do 26. Pode rodar mais de uma vez. Não apaga dados.

-- 1) Rascunho da matrícula (um por conta). Guarda a etapa e o que já foi digitado.
create table if not exists public.rascunhos_matricula (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  etapa int not null default 0,
  dados jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
alter table public.rascunhos_matricula enable row level security;

drop policy if exists "rascunho: so o dono" on public.rascunhos_matricula;
create policy "rascunho: so o dono" on public.rascunhos_matricula for all
  using (dono = auth.uid()) with check (dono = auth.uid());

grant select, insert, update, delete on public.rascunhos_matricula to authenticated;
-- Sem gatilho de auditoria de propósito: o rascunho é salvo automaticamente a cada campo digitado
-- e encheria o registro de alterações. A matrícula enviada continua auditada normalmente.

-- 2) Fotos do rascunho: o dono pode apagar só os arquivos "rascunho-*" da própria pasta
drop policy if exists "docs: dono apaga rascunho" on storage.objects;
create policy "docs: dono apaga rascunho" on storage.objects for delete using (
  bucket_id = 'documentos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and storage.filename(name) like 'rascunho-%');

-- 3) Matrícula aprovada: o responsável pode atualizar contato e autorização de imagem
drop policy if exists "matricula: dono atualiza contato" on public.matriculas;
create policy "matricula: dono atualiza contato" on public.matriculas for update
  using (dono = auth.uid() and status = 'Aprovada')
  with check (dono = auth.uid());

-- 4) O que o responsável pode mudar (substitui a regra do arquivo 19):
--    em análise (Recebida, Em análise, Aguardando documentos): dados, foto e documentos;
--    aprovada: só responsável, WhatsApp, e-mail, CEP e autorização de imagem.
create or replace function public.limita_dono()
returns trigger language plpgsql as $$
declare livres text[];
begin
  if current_user in ('authenticated','anon') and old.dono = auth.uid()
     and not public.tem_papel(array['admin','secretaria','treinador']) then
    if old.status in ('Recebida','Em análise','Aguardando documentos') then
      livres := array['foto_path','docs_paths','status','atualizado','nome','nascimento','rg','cpf','cep',
                      'responsavel','whatsapp','email','pai','mae','categoria','sexo','posicao','clube_anterior','uso_imagem'];
    else
      livres := array['atualizado','responsavel','whatsapp','email','cep','uso_imagem'];
    end if;
    if (to_jsonb(new) - livres) is distinct from (to_jsonb(old) - livres) then
      raise exception 'Este dado só pode ser alterado pela secretaria.';
    end if;
    if new.status is distinct from old.status
       and not (old.status = 'Aguardando documentos' and new.status = 'Em análise') then
      raise exception 'Só a equipe altera o status da matrícula.';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists limita_dono on public.matriculas;
create trigger limita_dono before update on public.matriculas
  for each row execute function public.limita_dono();

notify pgrst, 'reload schema';

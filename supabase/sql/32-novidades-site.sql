-- IDE · patrocinadores com WhatsApp e Instagram, depoimentos, vídeos e números do projeto.
-- Rode DEPOIS do 31. Pode rodar mais de uma vez. Não apaga dados.

-- 1) Patrocinadores: WhatsApp e Instagram em campos próprios
alter table public.patrocinadores add column if not exists whatsapp text;
alter table public.patrocinadores add column if not exists instagram text;

-- corrige cadastros antigos que tinham Instagram/telefone dentro do campo "link"
update public.patrocinadores set whatsapp = '(61) 99305-8709', instagram = '@djleon1984', link = null
 where nome ilike 'DJ Leon%' and whatsapp is null and link ilike '%djleon1984%';
update public.patrocinadores set instagram = '@mvteech', link = null
 where nome ilike 'mvteech%' and instagram is null and link ilike '%instagram.com/mvteech%';

-- 2) Depoimentos (só aparecem no site quando "publicado")
create table if not exists public.depoimentos (
  id uuid primary key default gen_random_uuid(),
  nome text not null, relacao text, texto text, foto_path text,
  publicado boolean not null default false, criado timestamptz default now()
);
alter table public.depoimentos enable row level security;
drop policy if exists "pub depoimentos" on public.depoimentos;
create policy "pub depoimentos" on public.depoimentos for select using (publicado or public.tem_papel(array['admin','comunicacao']));
drop policy if exists "esc depoimentos" on public.depoimentos;
create policy "esc depoimentos" on public.depoimentos for all using (public.tem_papel(array['admin','comunicacao'])) with check (public.tem_papel(array['admin','comunicacao']));
grant select on public.depoimentos to anon, authenticated;
grant insert, update, delete on public.depoimentos to authenticated;
drop trigger if exists audita on public.depoimentos;
create trigger audita after insert or update or delete on public.depoimentos for each row execute function public.registra_auditoria();

-- 3) Vídeos (links de Reels/posts do Instagram ou do YouTube)
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null, link text,
  publicado boolean not null default true, criado timestamptz default now()
);
alter table public.videos enable row level security;
drop policy if exists "pub videos" on public.videos;
create policy "pub videos" on public.videos for select using (publicado or public.tem_papel(array['admin','comunicacao']));
drop policy if exists "esc videos" on public.videos;
create policy "esc videos" on public.videos for all using (public.tem_papel(array['admin','comunicacao'])) with check (public.tem_papel(array['admin','comunicacao']));
grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;
drop trigger if exists audita on public.videos;
create trigger audita after insert or update or delete on public.videos for each row execute function public.registra_auditoria();

-- 4) Números públicos do projeto: só contagens, nunca nomes
create or replace function public.numeros_ide()
returns table(atletas bigint, categorias bigint, jogos bigint) language sql stable security definer set search_path = public as
$$ select (select count(*) from public.atletas),
          (select count(*) from public.categorias where ativa),
          (select count(*) from public.jogos where data_hora < now()) $$;
grant execute on function public.numeros_ide() to anon, authenticated;

notify pgrst, 'reload schema';

-- IDE · chamada (presença nos treinos) por categoria e data. Rode DEPOIS do 24. Pode rodar mais de uma vez. Não apaga dados.
-- Treinador e admin fazem a chamada. O atleta (e o responsável) só veem a frequência da própria matrícula.

create table if not exists public.chamadas (
  id uuid primary key default gen_random_uuid(),
  categoria text not null,
  data date not null,
  feita_por uuid default auth.uid(),
  criado timestamptz default now(),
  atualizado timestamptz default now(),
  unique (categoria, data)
);
create table if not exists public.presencas (
  id uuid primary key default gen_random_uuid(),
  chamada_id uuid not null references public.chamadas(id) on delete cascade,
  matricula_id uuid not null references public.matriculas(id) on delete cascade,
  status text not null check (status in ('presente','falta','justificada')),
  unique (chamada_id, matricula_id)
);
create index if not exists presencas_matricula_idx on public.presencas(matricula_id);
alter table public.chamadas enable row level security;
alter table public.presencas enable row level security;

-- equipe técnica: tudo
drop policy if exists "chamada: equipe" on public.chamadas;
create policy "chamada: equipe" on public.chamadas for all
  using (public.tem_papel(array['admin','treinador'])) with check (public.tem_papel(array['admin','treinador']));
drop policy if exists "presenca: equipe" on public.presencas;
create policy "presenca: equipe" on public.presencas for all
  using (public.tem_papel(array['admin','treinador'])) with check (public.tem_papel(array['admin','treinador']));

-- atleta e responsável: só leem a própria presença e a data da chamada
drop policy if exists "presenca: atleta le a sua" on public.presencas;
create policy "presenca: atleta le a sua" on public.presencas for select using (
  exists (select 1 from public.matriculas m where m.id = presencas.matricula_id
          and (m.dono = auth.uid() or m.atleta_user = auth.uid())));
drop policy if exists "chamada: atleta le a sua" on public.chamadas;
create policy "chamada: atleta le a sua" on public.chamadas for select using (
  exists (select 1 from public.presencas p join public.matriculas m on m.id = p.matricula_id
          where p.chamada_id = chamadas.id and (m.dono = auth.uid() or m.atleta_user = auth.uid())));

-- frequência por atleta de uma categoria, num período (respeita as regras acima)
create or replace function public.frequencia(p_categoria text, p_de date default null, p_ate date default null)
returns table(matricula_id uuid, presentes int, faltas int, justificadas int)
language sql stable security invoker set search_path = public as
$$ select p.matricula_id,
          count(*) filter (where p.status = 'presente')::int,
          count(*) filter (where p.status = 'falta')::int,
          count(*) filter (where p.status = 'justificada')::int
     from public.presencas p join public.chamadas c on c.id = p.chamada_id
    where c.categoria = p_categoria
      and (p_de is null or c.data >= p_de) and (p_ate is null or c.data <= p_ate)
    group by p.matricula_id $$;

grant select, insert, update, delete on public.chamadas, public.presencas to authenticated;
grant execute on function public.frequencia(text, date, date) to authenticated;

do $$ declare t text; begin
  foreach t in array array['chamadas','presencas']
  loop
    execute format('drop trigger if exists audita on public.%I', t);
    execute format('create trigger audita after insert or update or delete on public.%I for each row execute function public.registra_auditoria()', t);
  end loop;
end $$;
notify pgrst, 'reload schema';

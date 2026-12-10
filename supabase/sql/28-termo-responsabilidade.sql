-- 28-termo-responsabilidade.sql · aceite do Termo de responsabilidade do IDE (objetos pessoais, segurança e acidentes).
-- Guarda a data e hora do aceite na matrícula. Rode DEPOIS do 27. Pode rodar mais de uma vez. Não apaga dados.

alter table public.matriculas add column if not exists aceite_termo timestamptz;

-- o responsável pode registrar o aceite pelo site (matrícula em análise ou aprovada); o resto continua como no 27
create or replace function public.limita_dono()
returns trigger language plpgsql as $$
declare livres text[];
begin
  if current_user in ('authenticated','anon') and old.dono = auth.uid()
     and not public.tem_papel(array['admin','secretaria','treinador']) then
    if old.status in ('Recebida','Em análise','Aguardando documentos') then
      livres := array['foto_path','docs_paths','status','atualizado','nome','nascimento','rg','cpf','cep',
                      'responsavel','whatsapp','email','pai','mae','categoria','sexo','posicao','clube_anterior','uso_imagem','aceite_termo'];
    else
      livres := array['atualizado','responsavel','whatsapp','email','cep','uso_imagem','aceite_termo'];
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

notify pgrst, 'reload schema';

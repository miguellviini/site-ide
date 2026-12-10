-- 31-documentos-aprovados.sql · o responsável também troca foto e documentos vencidos (atestado, declaração escolar…)
-- depois que a matrícula foi aprovada, pela Área do atleta. Rode DEPOIS do 30. Pode rodar mais de uma vez. Não apaga dados.

-- aprovada: contato, autorização de imagem, aceite do termo e agora também a foto e os documentos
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
      livres := array['atualizado','responsavel','whatsapp','email','cep','uso_imagem','aceite_termo','foto_path','docs_paths'];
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

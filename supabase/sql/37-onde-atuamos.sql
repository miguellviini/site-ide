-- IDE · "Onde atuamos" mostra só DF e Entorno. Rode DEPOIS do 36. Pode rodar mais de uma vez.
insert into public.site_textos (chave, texto, atualizado) values ('comunidades', 'DF e Entorno', now())
on conflict (chave) do update set texto = excluded.texto, atualizado = now();

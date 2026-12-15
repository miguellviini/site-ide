-- IDE · a pedido da direção: remove a revelação do Gustavo "Pingo" e os parágrafos sobre ele no texto "Nossa história".
-- Rode DEPOIS do 34. Pode rodar mais de uma vez.
delete from public.revelacoes where nome ilike '%Pingo%';
update public.site_textos set texto = $h$Nossa história — Instituto DF Entorno

Fundado em 2017, em Valparaíso de Goiás, o Instituto DF Entorno (IDE) nasceu com uma missão: transformar vidas por meio do esporte, promover inclusão social e criar oportunidades para crianças e adolescentes.

Idealizado por Cristiano Soares, o Instituto surgiu acreditando que o esporte vai muito além das quatro linhas. É uma ferramenta capaz de ensinar valores, despertar talentos, fortalecer sonhos e abrir portas para um futuro melhor.

Ao longo de sua trajetória, o IDE vem trabalhando para oferecer oportunidades a jovens de comunidades como Céu Azul, Anhanguera e Vila Guaíra, utilizando o futebol como instrumento de educação, disciplina, respeito, união e cidadania.

Desde 2017, o Instituto DF Entorno segue acreditando no potencial de cada criança e adolescente, trabalhando não apenas para formar atletas, mas principalmente para formar cidadãos preparados para a vida.

Nossa maior conquista não é apenas revelar talentos, mas transformar histórias, construir oportunidades e mostrar que todo sonho merece uma chance.

Instituto DF Entorno — Transformando vidas através do esporte!$h$, atualizado = now()
 where chave = 'clube_historia' and (texto ilike '%Pingo%' or texto ilike '%Atlético Mineiro%');
notify pgrst, 'reload schema';

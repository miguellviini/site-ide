# Instituto DF e Entorno (IDE) – site e painel

Site em HTML único (`index.html`) ligado ao Supabase (login, banco de dados e arquivos).

## Arquivos
- `index.html`: site público, matrícula, Área do atleta e Painel ADM.
- `config.js`: URL e chave **publishable** do Supabase. Nunca coloque aqui a chave `secret` ou `service_role`.
- `supabase-schema.sql`: tabelas, regras de segurança (RLS) e armazenamento. Rodar primeiro.
- `supabase/sql/04..06`: avisos, treinos, galeria, eventos, contas de atletas e auditoria. Rodar em ordem, depois do schema.

## Configuração
1. Supabase > SQL Editor: rodar `supabase-schema.sql` e depois os arquivos de `supabase/sql/` em ordem (04, 05, 06).
2. Supabase > Authentication: ligar e-mail e senha; em URL Configuration, colocar o endereço do site em Site URL.
3. Colar a Publishable Key em `config.js`.
4. Publicar no GitHub Pages: Settings > Pages > Branch `main`, pasta `/ (root)`.
5. Criar a conta de administrador pelo site e rodar no SQL Editor:
   `update public.perfis set papel='admin' where id=(select id from auth.users where email='SEU_EMAIL');`

## Papéis
admin, secretaria, financeiro, treinador, comunicacao, atleta (padrão de todo cadastro novo).

## Pendências conhecidas

- Pix com confirmação manual. Confirmação automática exige gateway (Asaas, Mercado Pago ou Pagar.me) e função no servidor.
- Falta política de privacidade e termos revisados por profissional (o sistema guarda dados de menores).

## Atualização do banco
Rode `supabase/sql/ATUALIZAR-SUPABASE.sql` (junta 04 a 07) no SQL Editor. Se já rodou e apareceu "permission denied", rode só `08-so-permissoes.sql`.

## Arquivos do site
`index.html` (páginas), `style.css`, `app.js` (lógica), `img/` (fotos e logo).
Entradas e saídas, Pagamentos, Sócios, Loja, Transparência e Usuários agora ficam no banco. Textos de privacidade e termos são modelo: revisar com advogado.

## Chamada e frequência
- Painel ADM > **Chamada**: o treinador ou o admin escolhe a categoria e a data, e marca cada atleta como Presente, Falta ou Justificada. A lista traz todos os atletas com matrícula **Aprovada** naquela categoria.
- Abaixo da chamada aparece a tabela de frequência de cada atleta (este mês, 3 meses, ano ou tudo), com exportação para planilha. Frequência = presenças ÷ (presenças + faltas): a falta justificada não baixa a frequência.
- O atleta e o responsável veem a própria frequência em **Minha matrícula**.
- Antes de usar, rode `supabase/sql/25-chamada.sql` no SQL Editor (cria as tabelas `chamadas` e `presencas`, as regras de acesso e a função `frequencia`).

## Matrícula pendente
Nas matrículas com status Recebida, Em análise ou Aguardando documentos, o painel lista o que falta (foto e documentos) e monta a mensagem para o WhatsApp do responsável, que pode ser editada antes de enviar.

## Contribuição mensal
- Todo mês o sistema cria a cobrança de cada atleta com matrícula **Aprovada** (valor e dia de vencimento ajustáveis em Painel ADM > Financeiro; padrão R$ 35,00 até o dia 15).
- No 1º dia útil, o painel Financeiro destaca o **lembrete por WhatsApp**: o botão "Enviar próximo lembrete" abre o WhatsApp de cada responsável com a mensagem pronta, um por vez, e marca quem já recebeu.
- O responsável paga pelo Pix e envia o comprovante (foto ou PDF) em **Minha matrícula**. O financeiro vê o comprovante, confirma o pagamento e o site gera o **recibo numerado** (para imprimir ou salvar em PDF) e lança a entrada no caixa.
- Antes de usar, rode `supabase/sql/26-mensalidades.sql` no SQL Editor.

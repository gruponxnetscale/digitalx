# app/ — sistema interno da Digital X

Gerador de arte de exame para o Instagram. Fica em
https://clinicadigitalx.com.br/app/ e é protegido por login.

## Como instalar (uma vez)

1. **Supabase** — crie o projeto (ou use um existente). Em
   *Project Settings -> API* copie a **Project URL** e a **anon public key**
   e coloque em `config.js`. Esses dois valores são públicos por natureza:
   podem ficar no código.
2. Em *SQL Editor*, cole o conteúdo de `supabase.sql`, troque
   `SEU-EMAIL@AQUI.COM` pelo seu e-mail e rode. Isso cria a tabela de
   acessos, as travas e deixa você como admin.
3. Em *Authentication -> Providers -> Email*, deixe **Confirm email**
   desligado se quiser que a equipe entre sem confirmar o e-mail.
4. Abra `/app/`, clique em **Primeiro acesso** e crie sua senha.

## Como liberar alguém

Entre no sistema, aba **Acessos**, digite o e-mail e clique em Liberar.
A pessoa abre `/app/`, usa **Primeiro acesso** e escolhe a própria senha.
Quem não está na lista não consegue nem criar conta — a trava está no
banco, não no navegador.

## Importante

As radiografias **não sobem para servidor nenhum**. O recorte e a montagem
acontecem no navegador de quem está usando, e só o PNG final sai, pelo
download. O Supabase guarda apenas e-mail e senha de quem tem acesso.

## Não apague esta pasta

O site principal é exportado do Claude Design por cima da raiz do
repositório. A pasta `app/` não faz parte dessa exportação e precisa ser
preservada nos commits de atualização do site.

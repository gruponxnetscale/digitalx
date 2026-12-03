# app/ — sistema interno da Digital X

Gerador de arte de exame para o Instagram, em
https://clinicadigitalx.com.br/app/

## O que ele faz

Recebe as radiografias (arraste, Ctrl+V, seletor de arquivo ou um **zip
inteiro** baixado do Drive, em lote),
sugere onde cortar o cabecalho com nome do paciente, monta a arte no padrao
do destaque "Diagnostico com precisao" — moldura turquesa, logo no topo,
legenda embaixo — alternando fundo turquesa e azul, e entrega PNG em
1080x1920 (story) ou 1080x1350 (feed), uma a uma ou tudo num zip.

**As radiografias nao sobem para servidor nenhum.** O recorte e a montagem
acontecem no navegador de quem esta usando. So o PNG final sai, pelo
download. A pagina nao tem backend: e HTML, CSS e JavaScript estaticos.

## A senha

Fica em `config.js`, na constante `SENHA`. Trocar ali e dar commit ja vale
para todo mundo. O navegador lembra por 30 dias (`DIAS_LEMBRAR`); o botao
"Sair" esquece.

**Seja honesto sobre o que essa trava e:** a senha esta no codigo-fonte da
pagina. Quem souber o endereco e abrir o codigo le a senha. Ela serve para
manter a pagina fora do caminho de quem passa por ali, nao para resistir a
alguem decidido. Como o sistema nao guarda nada — nem imagem, nem dado de
paciente — o pior caso e alguem usar o gerador e fazer arte com a logo da
clinica.

Se um dia isso incomodar, o caminho e login de verdade. O arquivo
`supabase-para-depois.sql` ja tem a estrutura pronta (tabela de acessos,
politicas e trava de cadastro no banco). Falta so um projeto no Supabase:
a conta gruponxdigital@gmail.com esta no limite de 2 projetos do plano
gratuito, entao seria plano Pro ou uma conta nova, de preferencia no nome
da propria clinica.

## Cuidado com o nome do paciente

O corte do topo e sugerido automaticamente: o sistema procura a primeira
faixa clara que atravessa a imagem (a tarja do tipo de exame nas
tomografias, a borda da radiografia nas panoramicas) e corta acima dela.
Quando nao encontra, marca a miniatura com o selo **CONFERIR** e deixa o
corte em zero — nesse caso alguem precisa olhar.

Isso resolve cabecalho. **Nao resolve nome queimado no meio da imagem.**
Radiografia nessa condicao nao deve ser usada.

## Nao apague esta pasta

O site principal e exportado do Claude Design por cima da raiz do
repositorio. A pasta `app/` nao faz parte dessa exportacao e precisa ser
preservada nos commits de atualizacao do site.

## Zip

Da pra jogar o zip direto, do jeito que o Google Drive entrega quando voce
baixa uma pasta. O sistema le o indice do arquivo e descompacta no proprio
navegador — aceita tanto deflate (o que Drive e Windows geram) quanto
arquivos sem compressao.

Ignora sozinho: pastas, lixo do macOS (`__MACOSX/`) e arquivos ocultos.
Avisa, em vez de falhar calado, quando encontra algo que o navegador nao
consegue abrir — **.HEIC e .HEIF, que e o padrao de foto do iPhone**, alem
de .pdf, .tiff e .dcm. Zip protegido por senha tambem e reportado.

Se o lote vier do iPhone, converta pra JPG antes de zipar; nenhum navegador
decodifica HEIC.

## Navegar e escolher

Na visao **Uma so** da pra passar de uma pra outra pelas setas da tela ou
pelas setas do teclado. A barra de espaco marca e desmarca a atual.

Na **Grade**, cada miniatura tem uma caixa no canto para incluir ou tirar da
selecao, e um X para remover da lista. "Marcar todas" e "Nenhuma" cuidam do
lote inteiro.

## Baixar

Tres botoes, nessa ordem:

- **Baixar esta** — so a que esta aberta.
- **Baixar N em PNG** — cada arte selecionada vira um arquivo separado. Na
  primeira vez o navegador pede permissao para baixar varios de uma vez.
- **Baixar N num zip** — tudo num arquivo so.

## Arquivos de logo

Sao dois, e nao da para trocar um pelo outro:

- `logo.png` — branca, usada **dentro da arte**, sobre a moldura preta.
- `logo-escura.png` — azul, usada **na interface**, sobre o fundo branco.

## Postar no Instagram

O botao aparece **so no celular**. Ele entrega o PNG ao seletor de
compartilhamento do telefone, onde o Instagram e uma das opcoes; story ou feed
voce escolhe dentro do proprio app.

Nao da para abrir direto o compositor de story ou de feed com a arte ja dentro.
O Instagram so aceita isso de aplicativos registrados na Meta, pela area de
transferencia do sistema, e uma pagina web nao escreve ali. A outra via seria a
Graph API, que publica de verdade mas exige que a imagem esteja numa URL
publica: radiografia de paciente em URL publica nao da, entao esse caminho esta
descartado de proposito.

No computador o botao fica escondido, porque nao existe seletor nativo para
entregar o arquivo.

### Para onde o botao abre, no computador

Conferido em 03/12/2026, logado numa conta real:

- O menu **Criar** do Instagram na web tem Postar, Video ao vivo e Anuncio.
  Nao tem story. Entao feed pelo PC e nativo, story nao e.
- Story pelo PC sai pelo **Meta Business Suite**, em
  `business.facebook.com/latest/story_composer/`, que tem a aba "Story do
  Instagram", area de arrastar a midia e os botoes de compartilhar agora ou
  programar.

Por isso o botao abre o Instagram quando o formato e feed e o Business Suite
quando e story. Se um dia o Instagram passar a publicar story pela web, troque
so essa URL em gerador.js.

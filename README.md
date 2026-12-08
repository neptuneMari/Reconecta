# Reconecta

Uma ferramenta para recontatar clientes antigos pelo WhatsApp e por e-mail, sem copiar e colar
número por número.

**[Ver a demonstração](https://neptunemari.github.io/Reconecta/?demo)** (dados fictícios) ·
[Abrir a ferramenta](https://neptunemari.github.io/Reconecta/)

![Painel do Reconecta](docs/painel.png)

## Por que eu fiz

Uma pessoa da minha família trabalha recontatando clientes antigos. O dia dela era assim: copiar
o número da planilha, abrir o WhatsApp, descobrir que o número nem tinha conta, escrever a mesma
mensagem de novo, voltar para a planilha e anotar. Uma semana depois, tentar lembrar quem não
tinha respondido.

Fiz o Reconecta para tirar essa parte repetitiva do caminho. Ele confere se o número tem
WhatsApp, monta a mensagem com o nome do cliente (variando o texto a cada envio), manda a
proposta por e-mail quando não dá pelo WhatsApp, avisa quem precisa de retorno e mantém uma
planilha do Excel atualizada. Ela usa todo dia, e boa parte do que está aqui veio de pedidos dela.

Nada depende de uma empresa específica: nome do negócio, textos e modelos de e-mail são
configuráveis. E tudo roda no navegador; nenhum dado de cliente vai para servidor.

## O que dá para fazer

- **Demonstração:** abrindo o endereço com `?demo` no fim, o site carrega 48 clientes fictícios
  num espaço separado, sem tocar nos dados reais. É o jeito mais rápido de ver tudo funcionando.
- **Textos por ramo:** carros por assinatura, clínica, academia, imobiliária, escola ou um modelo
  neutro. Escolher um preenche as mensagens do WhatsApp, os retornos e o e-mail.
- **Tempo economizado:** conto 3 minutos por envio e somo na semana. O mesmo cartão gera um
  resumo do dia para colar no grupo da equipe.
- **Lista de ligações:** quando o cliente não tem WhatsApp e o e-mail volta, ele entra na lista
  **Para ligar**. Quem não atende volta no dia seguinte, até três tentativas.
- **Funil e quadro:** quantos clientes chegaram a cada etapa, e um quadro em colunas onde dá para
  arrastar o cliente e registrar a resposta.
- **Relatórios:** canais numa barra só, respostas por tipo, taxa de resposta em cada tabela e um
  mapa de calor mostrando em que dia e horário os clientes mais respondem.

| Quadro de clientes                                | Textos por ramo                               |
| ------------------------------------------------- | --------------------------------------------- |
| ![Quadro de clientes em colunas](docs/quadro.png) | ![Escolha de textos por ramo](docs/ramos.png) |

![Relatórios com canais, respostas e mapa de calor](docs/relatorios.png)

Feito com React, TypeScript, Vite, styled-components, Dexie (IndexedDB), ECharts e ExcelJS.
Testes com Vitest.

[Primeiros passos](#como-usar) · [No dia a dia](#funcionalidades) · [Cuidados](#lgpd) ·
[Para quem programa](#desenvolvedores)

---

<a id="como-usar"></a>

## Primeiros passos

Não precisa saber programar.

**1. Abra a ferramenta.** Acesse
[neptunemari.github.io/Reconecta](https://neptunemari.github.io/Reconecta/) no **Google Chrome**
ou no **Microsoft Edge** e salve nos favoritos. Se preferir usar sem internet, também dá para
gerar um arquivo único (`dist-offline/index.html`, com `npm run build:offline`) e abrir com dois cliques.

**2. Preencha os dados da empresa.** No primeiro acesso, a ferramenta pergunta o seu nome e o
tipo de negócio, e já deixa as mensagens prontas para o seu ramo. Em
**Configurações → Empresa**, coloque o nome do negócio, o telefone e, se quiser, a razão social.
Em **Configurações → Mensagens automáticas** e **Modelos de proposta**, adapte os textos ao seu
ramo.

**3. Escolha onde o WhatsApp vai abrir.** Fica em **Configurações → Empresa → Onde abrir o
WhatsApp**, e há duas opções:

- **App do WhatsApp no computador** (a que eu recomendo). Instale o WhatsApp para Windows pela
  Microsoft Store e entre com o WhatsApp (ou WhatsApp Business) que você usa no trabalho. A cada cliente, o app só troca de
  conversa, sem encher a tela de abas. Na primeira vez, o navegador pergunta se pode abrir o
  WhatsApp: marque para sempre permitir.
- **WhatsApp Web**. Funciona sem instalar nada, mas o navegador pode abrir uma aba nova a cada
  cliente, porque o WhatsApp Web não deixa outros sites reaproveitarem a aba dele.

**4. Deixe o Gmail (ou o Outlook) da empresa aberto** no mesmo navegador, para as propostas
por e-mail.

**5. Conecte a planilha de controle** em **Planilhas**. Isso é o que garante que nada se perca
(mais sobre isso [aqui](#planilha)).

Pronto. A partir daí, o menu da esquerda (no celular, ele fica no topo) leva a tudo:

- **Início**: onde você cadastra clientes e vê como andam os contatos do dia.
- **Clientes**: a lista completa, com busca e filtros. Clicando em alguém, você vê o
  histórico, registra a resposta e as ligações, edita, contata de novo, bloqueia ou exclui.
- **Planilhas**: importar uma lista, exportar para o Excel e conectar a planilha de controle.
- **Relatórios**: quem recebeu proposta, quem respondeu, qual canal e qual mensagem funcionam
  melhor, e exportação em CSV por período.
- **Configurações**: os dados da empresa, os textos das mensagens, os modelos de proposta, os
  avisos e a privacidade.

> [!TIP]
> Procurando alguém? Aperte <kbd>Ctrl</kbd> + <kbd>K</kbd> e digite o nome, o telefone ou o
> e-mail. E fique de olho no **sino** do topo: ele avisa quando tem cliente esperando retorno,
> cliente pendente, cliente para ligar ou planilha desconectada.

---

<a id="funcionalidades"></a>

## No dia a dia

### Falando com um cliente novo

```mermaid
flowchart LR
    A[Nome] --> B{Telefone<br/>ou e-mail?}
    B -- telefone --> C{Verificar no<br/>WhatsApp}
    B -- só tenho o e-mail --> E
    C -- abriu a conversa --> D[Escolher a mensagem<br/>e enviar]
    C -- número inválido --> G{Tem e-mail?}
    G -- sim --> E[Enviar a proposta<br/>por e-mail]
    G -- não --> H[Registrar sem contato<br/>e ir para Para ligar]
    D --> F[Contato registrado]
    E --> F
```

Comece pela página **Início**, no cartão **Cadastrar cliente**. Digite o **nome** e escolha como
vai falar com a pessoa: **Só telefone**, **Só e-mail** ou **Telefone e e-mail**.

Com telefone, clique em **Verificar no WhatsApp**. A conversa abre vazia, só para você ver se o
número existe, e a mensagem pronta aparece no Reconecta. Digitou algo errado? Clique em
**Voltar**.

> [!NOTE]
> Por que abrir o WhatsApp para conferir? Porque o WhatsApp não permite que sites perguntem se
> um número tem conta. Ferramentas que prometem fazer isso vão contra as regras do WhatsApp e
> podem fazer o número ser bloqueado.

**Só tem o e-mail do cliente?** Escolha **Só e-mail**, preencha o endereço e clique em
**Continuar para o e-mail**. Se o e-mail parecer digitado errado (um `gmal.com`, por exemplo),
aparece um aviso **Você quis dizer…?** com um botão para corrigir.

**Se a conversa abriu**, a ferramenta mostra uma mensagem pronta. Não gostou do texto? Clique em
**Gerar outra versão** quantas vezes quiser. Quando achar a certa, clique em **Usar este texto no
WhatsApp**, aperte _Enviar_ lá no WhatsApp e volte para clicar em **Mensagem enviada**. (A tecla
<kbd>Enter</kbd> faz esses dois passos, um de cada vez.) Daí em diante, a conversa é com você.

**Se apareceu "número inválido"**, clique em **Não tem WhatsApp** (ou aperte <kbd>E</kbd>).
Se o cliente tiver e-mail, confira a **prévia do e-mail** e clique em **Abrir e-mail com a
proposta**: o e-mail abre já preenchido, com destinatário, assunto e o texto da proposta. É só
enviar e confirmar em **E-mail enviado**.

Se ele também não tiver e-mail, clique em **Não, registrar sem contato**. O cliente vai para a
lista **Para ligar** (mais sobre isso [aqui](#ligacoes)).

Depois de registrar, a ficha fica limpa para o próximo cliente, e um aviso no rodapé confirma o
registro. Registrou errado? Clique em **Desfazer** nesse aviso, que fica alguns segundos na tela.

Se o telefone ou o e-mail já estiver cadastrado, não tem problema: o novo contato entra no
histórico da mesma pessoa, sem criar um cadastro duplicado.

### Trabalhando uma lista inteira

Tem uma lista grande? Em **Planilhas**, clique em **Baixar modelo de importação**, preencha com
o nome e o telefone, o e-mail ou os dois, e arraste o arquivo para **Importar clientes**.

Antes de importar, a ferramenta mostra o que ficou de fora e por quê: telefones ou e-mails
inválidos, nomes em branco, linhas sem telefone e sem e-mail, repetidos, gente que já está
cadastrada e quem pediu para não ser mais contatado. O resto entra como **Pendente**. Se algum
e-mail parecer digitado errado, a ferramenta mostra a sugestão de correção e um botão para
corrigir todos de uma vez.

Depois, na página **Início**, clique em **Contatar pendentes em sequência**. A ferramenta abre um
cliente depois do outro, do mais antigo para o mais novo, já com os dados preenchidos (quem só
tem e-mail vai direto para o envio por e-mail).
Uma barrinha mostra em que ponto você está ("cliente 3 de 20"). Dá para **pular** alguém (ele
continua na lista) ou **sair da fila** a qualquer momento.

### Voltando a falar com quem não respondeu

Nem todo mundo responde na primeira. Por isso existe o botão **Retornar quem não respondeu**,
que monta uma fila com quem recebeu a proposta e está em silêncio há alguns dias (você escolhe
quantos em **Configurações → Notificações**).

Essas pessoas recebem uma **mensagem de retorno**: mais curta e sem repetir a apresentação toda.
Os textos ficam em **Configurações → Mensagens automáticas → Mensagens de retorno**.

Para ninguém se sentir perseguido, cada cliente recebe no máximo **2 retornos** sem responder
(dá para mudar esse número). Depois disso, a ferramenta para de sugerir aquela pessoa. Se ela
responder, a contagem recomeça.

Se quiser combinar uma data específica, abra o cliente e agende um **próximo retorno**. O sino
avisa quando o dia chegar.

### Registrando as respostas

A ferramenta cuida do primeiro contato. Quando o cliente se interessa, ele segue para um
especialista, e outro setor cuida do fechamento.

Para registrar como foi, abra o cliente em **Clientes** e marque a resposta:

`Aguardando resposta` → `Interessado` → `Encaminhado ao especialista` (ou `Não interessado`)

Se o e-mail voltou, marque `Não recebe e-mail`. Esse caso não conta como resposta nos relatórios,
e o cliente vai para a lista de ligações.

O sino avisa quando tem alguém **Interessado** que ainda não foi encaminhado. Para mandar a
lista ao especialista, use **Planilhas → Exportar encaminhados ao especialista**: sai uma
planilha com nome, telefone, e-mail, especialista, data e observações.

A **taxa de resposta**, na página Início, mostra quantos dos que receberam proposta responderam.

<a id="ligacoes"></a>

### Quando só resta ligar

Às vezes o número não tem WhatsApp e o e-mail volta. Para esses casos, a página **Clientes** tem
o filtro **Para ligar**, e a página **Início** mostra quantos estão esperando ligação.

Na ficha do cliente, o botão **Ligar para…** abre a discagem. Depois da ligação, marque como foi:
**Atendeu**, **Não atendeu**, **Caixa postal** ou **Número errado**. Cada tentativa fica no
histórico.

Quem não atende sai da lista naquele dia e volta no dia seguinte, até três tentativas. Quem
atende sai da lista, e aí dá para registrar a resposta normalmente (`Interessado`, por exemplo),
mesmo que nunca tenha recebido proposta por WhatsApp ou e-mail.

<a id="planilha"></a>

### A planilha de controle

Esta é a parte que mais vale a pena configurar logo no começo.

Em **Planilhas**, clique em **Criar nova planilha** (na primeira vez) ou em **Abrir planilha
existente**. A partir daí, a ferramenta atualiza o arquivo sozinha a cada mudança e lembra dele
da próxima vez que você abrir.

Além das colunas que você vê, a planilha guarda uma aba escondida com o histórico completo de
cada cliente. Então, se algum dia os dados do navegador se perderem, é só abrir a planilha de
novo e tudo volta.

<details>
<summary>Quais colunas a planilha tem?</summary>

<br/>

Nome · Telefone · Possui WhatsApp · E-mail · Canal utilizado · Status do envio ·
Data do cadastro · Horário do cadastro · Último contato · Motivo da falha · Resposta do
cliente · Observações · Especialista · Responsável · Próximo retorno

</details>

> [!IMPORTANT]
> Deixe a planilha **fechada no Excel** enquanto usa a ferramenta. Com o arquivo aberto, o
> Windows não deixa ninguém mais gravar nele. Se isso acontecer, a ferramenta avisa e mostra
> um botão **Tentar de novo**.

> [!WARNING]
> Sem planilha conectada, os clientes ficam guardados **só no navegador**, e limpar os dados de
> navegação apaga tudo. Enquanto ela não estiver conectada, um aviso no topo da página vai
> lembrar você disso.

### Pequenas coisas que ajudam

- Dá para deixar a ferramenta aberta em mais de uma aba: o que você registra em uma aparece
  nas outras.
- Excluiu alguém sem querer? Clique em **Desfazer** no aviso que aparece no rodapé. Ele fica
  alguns segundos na tela.
- Em **Clientes**, você pode combinar filtros, selecionar várias pessoas de uma vez para
  exportar ou atualizar a resposta, e anotar canal preferido, responsável e tags de cada um.

---

<a id="lgpd"></a>

## Cuidados com as pessoas (e com o seu número)

### Privacidade e LGPD

Toda mensagem traz uma forma simples de o cliente dizer que não quer mais ser contatado.
Quando isso acontece, abra o cliente em **Clientes**, clique em **Pediu para sair** e confirme
em **Sim, bloquear**. Ele passa a aparecer como **Não deseja contato**, e a ferramenta não deixa
mais ninguém enviar mensagem para aquele número ou e-mail, nem sem querer. Isso vale também na
importação de planilhas.

Se o computador for compartilhado, use **Configurações → Privacidade → Limpar dados** ao
terminar. Na mesma tela dá para baixar uma cópia de segurança, e a ferramenta lembra você se já
faz 30 dias desde a última.

### Para o WhatsApp não bloquear o número

A ferramenta nunca envia nada sozinha. Quem aperta _Enviar_ é sempre uma pessoa, e é isso que
mantém o uso dentro das regras do WhatsApp.

Mesmo assim, o WhatsApp bloqueia números que recebem muitas denúncias. Então vale manter um
ritmo humano e falar só com as pessoas da sua lista. Para ajudar, a ferramenta mostra quantas
mensagens já saíram no dia e avisa quando você passa de **40** ou quando está enviando fora do
horário comercial (**segunda a sexta, das 8h às 20h**). Os dois limites podem ser ajustados em
**Configurações → Notificações**.

---

<a id="desenvolvedores"></a>

## Para quem programa

### Rodando na sua máquina

```bash
npm install
npm run dev       # abre o ambiente de desenvolvimento
npm test          # roda os testes (Vitest)
npm run lint      # procura problemas no código (oxlint)
npm run format    # formata o código (Prettier, 4 espaços)
npm run build          # gera a versão do site em dist/ (é a que vai para o GitHub Pages)
npm run build:offline  # gera dist-offline/index.html, um arquivo único que abre com dois cliques
```

### Do que é feito

React 19 com TypeScript e styled-components, empacotado pelo Vite. No site, o que é pesado só é
baixado quando é usado: a parte de planilhas, os gráficos e as páginas de Relatórios, Planilhas e
Configurações. Assim a primeira tela abre mais rápido. No `build:offline`, o
`vite-plugin-singlefile` junta tudo em um único `.html`, o que permite usar a ferramenta até
sem internet. Os clientes ficam no IndexedDB do navegador, pelo Dexie. Os gráficos são do
ECharts (importado por partes, para ficar leve), as planilhas são lidas e gravadas com o
ExcelJS, em segundo plano (Web Worker) para a tela não travar com listas grandes, e o visual
usa ícones Lucide e a fonte Inter. Os testes rodam no Vitest com a Testing Library e o
fake-indexeddb.

### Como o código está organizado

Algumas combinações que seguimos:

- As regras de negócio ficam em `utils/`, preferencialmente como **funções puras**; os módulos
  com testes têm o seu `.test.ts` ao lado.
- Cada componente fica em `X.tsx` e, se tiver estilos próprios, eles ficam em `X.styles.ts`, na
  mesma pasta. Assim o `.tsx` mostra só a estrutura e o comportamento. Peças de `ui/` que são só
  estilo (`Button`, `Badge`, `Notice`) não têm JSX, então são arquivos `.ts`.
- Gráficos reaproveitáveis ficam em `components/graficos/`. O que é só da página de relatórios
  (cartão, tabela, colunas, filtro) fica em `components/relatorios/`.
- Os dados que vêm de fora (planilha, backup, banco) passam pelas funções de `utils/clientes.ts`
  (`normalizeStatus`, `normalizeChannel`, `migrateResponse`...). Valor desconhecido vira um valor
  válido, nunca um `as` forçado.
- Não há backend. Os clientes vivem no IndexedDB (banco `reconecta-clientes`), as
  configurações e o histórico de importações no `localStorage`, e tudo é copiado para a
  planilha conectada.
- Mudou a estrutura do banco? Crie uma nova `database.version(n)` em `services/database.ts`.
  Nunca edite uma versão que já foi publicada.
- Um cliente é identificado pelo telefone ou, se não tiver, pelo e-mail (`getChaveContato`, em
  `utils/clientes.ts`).
- Os nomes do negócio estão em português (`Cliente`, `useClientes`, `FluxoContato`). Os campos
  salvos no navegador e na planilha continuam com os nomes originais em inglês (`name`, `status`,
  `nextFollowUpAt`...), para não quebrar os dados de quem já usa o site.

<details>
<summary>Ver a árvore de pastas</summary>

```
src/
├── App.tsx / App.styles.ts    navegação entre as páginas
├── config.ts                  valores padrão (textos, avisos)
├── context/                   configurações editáveis (useConfiguracoes) e ações dos clientes
│                              (useAcoesClientes: contatar, editar, responder, ligar, bloquear, excluir)
├── types/                     cliente.ts (cliente e histórico) e configuracoes.ts
├── utils/                     regras em funções puras, cada uma com seu .test.ts
│   ├── clientes.ts            cadastro sem duplicar, importação, migração de dados antigos
│   ├── relatorios.ts          indicadores, séries por dia, atividades
│   ├── retornos.ts            fila de retorno e limite de retornos
│   ├── ligacoes.ts            lista "Para ligar" e tentativas de ligação
│   ├── emailSugestao.ts       sugestão de correção para e-mails digitados errado
│   ├── configuracoes.ts       junta as configurações salvas com os valores padrão
│   ├── modelosRamo.ts         textos prontos por ramo de negócio
│   ├── indicadores.ts         tempo economizado, funil, quadro e resumo do dia
│   ├── clientesDemo.ts        clientes fictícios da demonstração (sempre os mesmos)
│   ├── avisos.ts              avisos do sino
│   ├── envio.ts               limite diário e horário comercial
│   ├── mensagens.ts / template.ts   mensagens variadas e marcadores {nome}, {empresa}...
│   └── telefone.ts, links.ts, busca.ts, filtrosClientes.ts, format.ts
├── services/
│   ├── planilha/              Excel: excel.ts (comum), planilhaControle.ts (planilha de controle),
│   │                          importacao.ts (modelo e importação), files.ts (abrir, gravar, baixar),
│   │                          planilhaControle.worker.ts (gera a planilha em segundo plano)
│   ├── database.ts            banco dos clientes (IndexedDB com Dexie)
│   ├── legacyMigration.ts     leva os clientes do localStorage antigo para o banco
│   ├── storageNames.ts        nomes das chaves e bancos do navegador (e o espaço separado da demonstração)
│   ├── demo.ts                entrar, sair e recomeçar a demonstração
│   ├── storageRename.ts       leva dados salvos com o nome antigo do projeto para os nomes novos
│   ├── handleStorage.ts       lembrar a planilha (IndexedDB, banco separado)
│   └── storageHealth.ts       aviso quando o navegador não consegue salvar ou ler
├── hooks/                     useClientes, useFilaContatos (filas), useFluxoContato, usePlanilha,
│                              useHistoricoImportacoes, useNavegacao, useRelatorio (dados dos relatórios),
│                              useStoredState, useKeyDown...
├── components/                estilos próprios ficam em arquivos X.styles.ts
│   ├── layout/                Sidebar, Topbar, MenuAvisos, AvisoBackup, AvisoDemo, DialogoBoasVindas
│   ├── pages/                 InicioPage, ClientesPage, PlanilhasPage, RelatoriosPage, ConfiguracoesPage
│   ├── inicio/                AvisoSemClientes, CartoesIndicadores, GraficoEvolucao, AtividadesRecentes,
│   │                          CartaoFila, BarraFila, CartaoFunil, CartaoTempoEconomizado
│   ├── fluxo/                 FluxoContato e as etapas (etapas/): nome, contato, WhatsApp e e-mail
│   ├── clientes/              DetalheCliente, ListaClientes, ItemListaClientes, QuadroClientes
│   │   └── ficha/             as partes da ficha do cliente: cabeçalho, resumo, ligação, resposta,
│   │                          observações, retorno e histórico
│   ├── planilhas/             CartaoImportacao, PainelPlanilha
│   ├── relatorios/            CartaoRelatorio (moldura de cada bloco), TabelaRelatorio, colunasRelatorio,
│   │                          CelulasTabela, FiltroPeriodo, IndicadoresRelatorio, ExportCsvButton
│   ├── configuracoes/         um formulário por aba (FormEmpresa, FormMensagens...) e PainelDados
│   ├── graficos/              Chart (embrulho do ECharts, carregado sob demanda), chartOptions,
│   │                          ModeToggle, BarraSegmentada,
│   │                          BarrasHorizontais, MapaRespostas, Ranking
│   └── ui/                    peças básicas: Button, TextField, Card, Badge, Avatar, EventIcon,
│                              SugestaoEmail, UndoToast...
└── styles/                    tema (vermelho, preto e branco) e estilos globais
```

</details>

### Publicação

Cada `push` na `main` roda os testes, gera o build e publica o site no
[GitHub Pages](https://neptunemari.github.io/Reconecta/), pelo workflow
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Se algum teste falhar, nada é
publicado e o site continua na última versão que funcionava.

---

Feito por Mariane Montanari. Sugestões e issues são bem-vindas.

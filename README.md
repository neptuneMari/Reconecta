<div align="center">

# Venngo · Recontato de clientes

Uma ferramenta simples para conversar de novo com quem já teve carro por assinatura
e descobrir se essa pessoa quer voltar a ter um, agora com a Venngo.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![styled-components](https://img.shields.io/badge/styled--components-6-DB7093?style=flat-square&logo=styledcomponents&logoColor=white)
![ECharts](https://img.shields.io/badge/ECharts-6-AA344D?style=flat-square&logo=apacheecharts&logoColor=white)
![Vitest](https://img.shields.io/badge/testes-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)

<br/>

[![Abrir a ferramenta](https://img.shields.io/badge/Abrir_a_ferramenta-D7192D?style=for-the-badge&logo=googlechrome&logoColor=white)](https://neptunemari.github.io/Venngo-/)

[Primeiros passos](#como-usar) · [No dia a dia](#funcionalidades) · [Cuidados](#lgpd) · [Para quem programa](#desenvolvedores)

</div>

---

## Por que ela existe

Recontatar uma lista de clientes à mão cansa: copiar o número, abrir o WhatsApp, descobrir
que o número nem tem conta, escrever a mesma mensagem pela vigésima vez, anotar tudo numa
planilha e, uma semana depois, lembrar quem ficou sem responder.

Esta ferramenta cuida dessa parte repetitiva para que você possa se concentrar na conversa.
Ela confere se o número tem WhatsApp, sugere uma mensagem já com o nome do cliente (cada vez
com um texto um pouco diferente), manda a proposta por e-mail quando não tem WhatsApp, lembra
quem precisa de um retorno e mantém uma planilha do Excel sempre atualizada.

E um detalhe importante: **tudo acontece no seu navegador.** Nenhum dado de cliente sai do seu
computador nem vai para servidor nenhum.

---

<a id="como-usar"></a>

## Primeiros passos

Não precisa saber programar. Em cinco minutos dá para começar.

**1. Abra a ferramenta.** Acesse
[neptunemari.github.io/Venngo-](https://neptunemari.github.io/Venngo-/) no **Google Chrome**
ou no **Microsoft Edge** e salve nos favoritos. Se preferir usar sem internet, também dá para
gerar um arquivo único (`dist-offline/index.html`, com `npm run build:offline`) e abrir com dois cliques.

**2. Escolha onde o WhatsApp vai abrir.** Fica em **Configurações → Empresa → Onde abrir o
WhatsApp**, e há duas opções:

- **App do WhatsApp no computador** (a que recomendamos). Instale o WhatsApp para Windows pela
  Microsoft Store e entre com o WhatsApp Business da empresa. A cada cliente, o app só troca de
  conversa, sem encher a tela de abas. Na primeira vez, o navegador pergunta se pode abrir o
  WhatsApp: marque para sempre permitir.
- **WhatsApp Web**. Funciona sem instalar nada, mas o navegador pode abrir uma aba nova a cada
  cliente, porque o WhatsApp Web não deixa outros sites reaproveitarem a aba dele.

**3. Deixe o Gmail (ou o Outlook) da empresa aberto** no mesmo navegador, para as propostas
por e-mail.

**4. Conecte a planilha de controle** em **Planilhas**. Isso é o que garante que nada se perca
(mais sobre isso [aqui](#planilha)).

Pronto. A partir daí, o menu da esquerda (no celular, ele fica no topo) leva a tudo:

- **Início**: onde você cadastra clientes e vê como andam os contatos do dia.
- **Clientes**: a lista completa, com busca e filtros. Clicando em alguém, você vê o
  histórico, registra a resposta, edita, contata de novo, bloqueia ou exclui.
- **Planilhas**: importar uma lista, exportar para o Excel e conectar a planilha de controle.
- **Relatórios**: quem recebeu proposta, quem respondeu, qual canal e qual mensagem funcionam
  melhor, e exportação em CSV por período.
- **Configurações**: os dados da empresa, os textos das mensagens, os modelos de proposta, os
  avisos e a privacidade.

> [!TIP]
> Procurando alguém? Aperte <kbd>Ctrl</kbd> + <kbd>K</kbd> e digite o nome, o telefone ou o
> e-mail. E fique de olho no **sino** do topo: ele avisa quando tem cliente esperando retorno,
> cliente pendente ou planilha desconectada.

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
    C -- número inválido --> E[Enviar a proposta<br/>por e-mail]
    D --> F[Contato registrado]
    E --> F
```

Comece pela página **Início**, no cartão **Novo contato**. À esquerda fica a ficha do cliente;
à direita, a mensagem. Preencha o **nome** e o **telefone** e clique em **Verificar no
WhatsApp**. A conversa abre vazia, só para você ver se o número existe, e a mensagem pronta
aparece ao lado. Precisa corrigir algo? Clique em **Alterar dados**.

> [!NOTE]
> Por que abrir o WhatsApp para conferir? Porque o WhatsApp não permite que sites perguntem se
> um número tem conta. Ferramentas que prometem fazer isso vão contra as regras do WhatsApp e
> podem fazer o número ser bloqueado.

**Só tem o e-mail do cliente?** Deixe o telefone em branco, preencha o e-mail e clique em
**Enviar por e-mail**. O cliente fica cadastrado só com o e-mail.

**Se a conversa abriu**, a ferramenta mostra uma mensagem pronta. Não gostou do texto? Clique em
**Gerar outra versão** quantas vezes quiser. Quando achar a certa, clique em **Usar este texto no
WhatsApp**, aperte _Enviar_ lá no WhatsApp e volte para clicar em **Mensagem enviada**. (A tecla
<kbd>Enter</kbd> faz esses dois passos, um de cada vez.) Daí em diante, a conversa é com você.

**Se apareceu "número inválido"**, clique em **Sem WhatsApp → e-mail** (ou aperte <kbd>E</kbd>),
digite o e-mail do cliente e confira a **prévia do e-mail** logo abaixo. Clique em **Abrir e-mail
com a proposta**: o e-mail abre já preenchido, com destinatário, assunto e o texto da proposta.
É só enviar e confirmar em **E-mail enviado**.

Depois de registrar, a ficha fica limpa para o próximo cliente, e um aviso no rodapé confirma o
registro. Registrou errado? Clique em **Desfazer** nesse aviso, que fica alguns segundos na tela.

Se o telefone ou o e-mail já estiver cadastrado, não tem problema: o novo contato entra no
histórico da mesma pessoa, sem criar um cadastro duplicado.

### Trabalhando uma lista inteira

Tem uma lista grande? Em **Planilhas**, clique em **Baixar modelo de importação**, preencha com
o nome e o telefone, o e-mail ou os dois, e arraste o arquivo para **Importar clientes**.

Antes de importar, a ferramenta mostra o que ficou de fora e por quê: telefones ou e-mails
inválidos, nomes em branco, linhas sem telefone e sem e-mail, repetidos, gente que já está
cadastrada e quem pediu para não ser mais contatado. O resto entra como **Pendente**.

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

O sino avisa quando tem alguém **Interessado** que ainda não foi encaminhado. Para mandar a
lista ao especialista, use **Planilhas → Exportar encaminhados ao especialista**: sai uma
planilha com nome, telefone, e-mail, especialista, data e observações.

A **taxa de resposta**, na página Início, mostra quantos dos que receberam proposta responderam.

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
Quando isso acontece, abra o cliente em **Clientes** e clique em **Bloquear**. Ele passa a
aparecer como **Não deseja contato**, e a ferramenta não deixa mais ninguém enviar mensagem
para aquele número ou e-mail, nem sem querer. Isso vale também na importação de planilhas.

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

React 19 com TypeScript e styled-components, empacotado pelo Vite. No site, a parte de
planilhas só é baixada quando é usada, para a página abrir mais rápido. No `build:offline`, o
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
- Quando um componente precisa de estilos próprios, eles ficam em `X.styles.ts`, na mesma pasta.
- Não há backend. Os clientes vivem no IndexedDB (banco `venngo-contatos-clientes`), as
  configurações e o histórico de importações no `localStorage`, e tudo é copiado para a
  planilha conectada.
- Mudou a estrutura do banco? Crie uma nova `database.version(n)` em `services/database.ts`.
  Nunca edite uma versão que já foi publicada.
- Um cliente é identificado pelo telefone ou, se não tiver, pelo e-mail (`getContactKey`, em
  `utils/records.ts`).

<details>
<summary>Ver a árvore de pastas</summary>

```
src/
├── App.tsx / App.styles.ts    navegação entre as páginas
├── config.ts                  valores padrão (textos, notificações)
├── context/                   configurações editáveis (SettingsProvider e useSettings)
├── types/                     tipos compartilhados (cliente, histórico, configurações)
├── utils/                     regras em funções puras, cada uma com seu .test.ts
│   ├── records.ts             cadastro sem duplicar, importação, migração de dados antigos
│   ├── reports.ts             indicadores, séries por dia, atividades
│   ├── followUps.ts           fila de retorno e limite de retornos
│   ├── settings.ts            migração das configurações salvas
│   ├── legacySettings.ts      textos padrão de versões anteriores (usados só na migração)
│   ├── notifications.ts       avisos do sino
│   ├── messages.ts / template.ts   mensagens variadas e marcadores {nome}, {empresa}...
│   └── phone.ts, links.ts, search.ts, format.ts
├── services/
│   ├── spreadsheet/           Excel: excel.ts (comum), controlSheet.ts (planilha de controle),
│   │                          importSheet.ts (modelo e importação), files.ts (abrir, gravar, baixar),
│   │                          controlSheet.worker.ts (gera a planilha em segundo plano)
│   ├── database.ts            banco dos clientes (IndexedDB com Dexie)
│   ├── legacyMigration.ts     leva os clientes do localStorage antigo para o banco
│   ├── handleStorage.ts       lembrar a planilha (IndexedDB, banco separado)
│   └── storageHealth.ts       aviso quando o navegador não consegue salvar ou ler
├── hooks/                     useStoredState, useContactRecords, useContactQueue (filas),
│                              useContactFlow, useSpreadsheet, useImportHistory, useKeyDown, useSavedFlag
├── components/                estilos próprios ficam em arquivos X.styles.ts
│   ├── layout/                Sidebar, Topbar, NotificationsMenu, avisos do topo
│   ├── pages/                 Home, Clients, Spreadsheets, Reports, Settings
│   ├── dashboard/             Hero, KpiCards, EvolutionChart, ActivityFeed, QueueCard, QueueBar
│   ├── flow/                  ContactFlow: ficha do cliente (ClientForm) e painéis de WhatsApp e e-mail (steps/)
│   ├── clients/               ClientDetail, ContactList, ContactListItem
│   ├── spreadsheets/          ImportCard, SpreadsheetPanel
│   ├── settings/              formulários de cada aba e DataPanel
│   ├── charts/                Chart (embrulho do ECharts), chartOptions, ModeToggle
│   └── ui/                    peças básicas: Button, TextField, Card, Badge, Avatar, EventIcon, UndoToast...
└── styles/                    tema (vermelho, preto e branco) e estilos globais
```

</details>

### Publicação

Cada `push` na `main` roda os testes, gera o build e publica o site no
[GitHub Pages](https://neptunemari.github.io/Venngo-/), pelo workflow
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Se algum teste falhar, nada é
publicado e o site continua na última versão que funcionava.

---

<div align="center">
<sub>Feito para a equipe Venngo, para que cada conversa comece um pouco mais fácil.</sub>
</div>

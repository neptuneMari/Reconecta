<div align="center">

# Venngo · Recontato de clientes

**Ferramenta interna para reconquistar quem já teve carro por assinatura.**
Confere se o número tem WhatsApp, envia a primeira mensagem (ou a proposta por e-mail),
acompanha as respostas e registra tudo em uma planilha do Excel.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![styled-components](https://img.shields.io/badge/styled--components-6-DB7093?style=flat-square&logo=styledcomponents&logoColor=white)
![ECharts](https://img.shields.io/badge/ECharts-6-AA344D?style=flat-square&logo=apacheecharts&logoColor=white)
![Vitest](https://img.shields.io/badge/testes-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)

🔒 **Tudo roda no navegador. Nenhum dado de cliente vai para servidor algum.**

[Como usar](#como-usar) · [Funcionalidades](#funcionalidades) · [LGPD](#lgpd) · [Para desenvolvedores](#desenvolvedores)

</div>

---

## ✨ Destaques

|                              |                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------- |
| 📱 **Verificação no WhatsApp** | Abre a conversa sem texto só para conferir se o número existe                       |
| 💬 **Mensagens variadas**      | Textos personalizados com `{nome}`, `{empresa}`... e uma versão nova a cada clique  |
| 📧 **Plano B por e-mail**      | Sem WhatsApp? A proposta sai pelo Gmail ou Outlook com um modelo pronto             |
| 🔁 **Filas e retornos**        | Contata pendentes em sequência e faz follow-up com limite para não insistir demais  |
| 📊 **Painel e relatórios**     | Indicadores, evolução dos contatos, conversão por canal e exportação CSV            |
| 📗 **Planilha do Excel**       | Regravada sozinha a cada mudança, e serve de cópia de segurança dos dados           |

---

<a id="como-usar"></a>

## 🚀 Como usar

> Não precisa saber programar.

1. Abra o arquivo da ferramenta (`dist/index.html`, gerado pelo `npm run build`) no
   **Google Chrome** ou no **Microsoft Edge**. É um arquivo único: abre com dois cliques.
2. Escolha onde o WhatsApp abre em **Configurações → Empresa → Onde abrir o WhatsApp**:
    - **App do WhatsApp no computador** _(recomendado)_: instale o WhatsApp para Windows
      (Microsoft Store) e entre com o WhatsApp Business da empresa. A cada cliente, o app só
      troca de conversa, sem abrir abas. Na primeira vez, o navegador pergunta se pode abrir
      o WhatsApp: marque para sempre permitir.
    - **WhatsApp Web** _(padrão)_: funciona sem instalar nada, mas o navegador pode abrir uma
      aba nova a cada cliente (o WhatsApp Web não deixa outro site reaproveitar a aba dele).
3. Deixe o **Gmail** (ou Outlook) da empresa aberto no mesmo navegador.
4. Navegue pelo menu à esquerda (no celular, fica no topo):

| Página               | Para que serve                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 🏠 **Início**        | Cadastro de cliente, indicadores, evolução dos contatos, atividades recentes e fila do dia                                                             |
| 👥 **Clientes**      | Lista com busca e filtros. Clique em um cliente para ver os dados, editar, registrar a resposta, ver o histórico, contatar de novo, bloquear ou excluir |
| 📗 **Planilhas**     | Importar clientes, baixar o modelo, exportar tudo para Excel, conectar a planilha de controle e ver as importações feitas                              |
| 📊 **Relatórios**    | Cadastrados, propostas enviadas, quem respondeu ou não, conversão por canal e mensagem, especialistas, padrões de resposta e exportação CSV por período |
| ⚙️ **Configurações** | Dados da empresa (inclusive o nome de quem envia), mensagens automáticas, modelos de proposta, notificações e privacidade                               |

> [!TIP]
> A busca no topo (atalho <kbd>Ctrl</kbd> + <kbd>K</kbd>) procura por nome, telefone ou e-mail.
> O 🔔 **sino** avisa sobre clientes sem resposta, clientes pendentes e planilha desconectada.

Na aba **Clientes** também dá para filtrar por canal, combinar filtros, selecionar vários
clientes para exportar ou atualizar respostas e usar o botão de contato rápido na lista. Canal
preferido, responsável e tags ficam nos dados do cliente.

---

<a id="funcionalidades"></a>

## 🧭 Funcionalidades

### Cadastro de um cliente

```mermaid
flowchart LR
    A[Nome] --> B[Telefone]
    B --> C{Verificar no<br/>WhatsApp}
    C -- abriu a conversa --> D[Escolher mensagem<br/>e enviar]
    C -- número inválido --> E[E-mail com<br/>a proposta]
    D --> F[Registrado ✔]
    E --> F
```

1. Digite o **nome** e clique em **Continuar**.
2. Digite o **telefone** e clique em **Verificar no WhatsApp**: a conversa abre **sem texto**,
   só para conferir se o número tem WhatsApp.
3. **Abriu a conversa?** Escolha a mensagem na tela (**Gerar outra versão** troca o texto
   quantas vezes quiser) e clique em **Usar este texto no WhatsApp**. Aperte _Enviar_ no
   WhatsApp e clique em **Mensagem enviada**. A tecla <kbd>Enter</kbd> faz os dois passos, um
   de cada vez. Daí em diante, a conversa continua com você, manualmente.
4. **Apareceu aviso de número inválido?** Clique em **Sem WhatsApp → e-mail** (atalho
   <kbd>E</kbd>), digite o e-mail (e escolha o modelo de proposta, se houver mais de um) e
   clique em **Abrir e-mail com a proposta**. Envie e clique em **E-mail enviado**.
5. Se o número já existir, o novo contato entra no **histórico** do mesmo cliente, sem
   criar cadastro duplicado.

### Contatar em sequência (filas)

No cartão da fila, na página **Início**:

- **Contatar pendentes em sequência**: abre os clientes importados um após o outro, do mais
  antigo para o mais novo, já com nome e telefone preenchidos.
- **Retornar quem não respondeu**: a mesma ideia, para quem recebeu a proposta e está sem
  resposta há X dias (o prazo fica em **Configurações → Notificações**).

Uma barra mostra "cliente 3 de 20", com **Pular este** e **Sair da fila**. Ao terminar um
cliente, **Próximo da fila** abre o seguinte. Os pulados continuam na lista.

### Mensagem de retorno (follow-up)

Quem **já recebeu a proposta** e é contatado de novo recebe uma **mensagem de retorno**, mais
curta e sem repetir a apresentação. Os textos ficam em **Configurações → Mensagens automáticas →
Mensagens de retorno** (uma por linha, sempre com a opção de sair).

Para não insistir demais, cada cliente recebe no máximo **2 retornos** sem responder (ajustável
em **Configurações → Notificações → Limite de retornos**). Depois disso, ele sai da fila de
retorno e dos avisos do sino. Se o cliente responder, a contagem recomeça.

### Respostas

A ferramenta cuida do pré-contato: conferir o WhatsApp, mandar a mensagem (ou o e-mail) e
registrar a resposta. Quem aceita a proposta é encaminhado ao especialista, e outro setor
cuida do fechamento.

Em **Clientes**, abra o cliente e marque a **Resposta do cliente**:

`Aguardando resposta` → `Interessado` → `Encaminhado ao especialista` · ou `Não interessado`

A **taxa de resposta** (página Início) é a fatia dos clientes que receberam proposta e
responderam. O sino avisa quando há **Interessados** ainda não encaminhados. Para entregar a
lista ao especialista, use **Planilhas → Exportar encaminhados ao especialista**: a planilha
traz nome, telefone, e-mail, especialista, data do encaminhamento e observações.

Para quem está aguardando resposta, dá para agendar uma **data de retorno** no detalhe do
cliente. O app avisa quando a data chegar; a mensagem continua sendo enviada manualmente.

### Importar uma lista de clientes

1. Em **Planilhas**, clique em **Baixar modelo de importação** e preencha
   (Nome e Telefone obrigatórios, E-mail opcional).
2. Arraste o arquivo para **Importar clientes**. Antes de importar, a ferramenta mostra
   telefones inválidos, nomes vazios, números repetidos, já cadastrados e de quem pediu para
   sair. Esses ficam de fora.
3. Os clientes entram como **Pendente**. Na página **Início**, clique em **Contatar pendentes
   em sequência**.

### Planilha de controle

Em **Planilhas**, use **Criar nova planilha** (primeira vez) ou **Abrir planilha existente**.
Ela é regravada sozinha a cada mudança e lembrada na próxima vez que a ferramenta abrir.

<details>
<summary><b>Colunas da planilha</b></summary>

Nome · Telefone · Possui WhatsApp · E-mail · Canal utilizado · Status do envio ·
Data do cadastro · Horário do cadastro · Último contato · Motivo da falha · Resposta do
cliente · Observações · Especialista · Responsável · Próximo retorno

A planilha também guarda uma aba oculta com os dados completos de cada cliente (histórico e
mensagem enviada). Se os dados do navegador se perderem, basta abrir a planilha de novo para
recuperar tudo.

</details>

> [!IMPORTANT]
> Feche a planilha no Excel enquanto usa a ferramenta. Com o arquivo aberto, o Windows
> bloqueia a gravação (a ferramenta avisa e mostra **Tentar de novo**).

> [!WARNING]
> Sem planilha conectada, os clientes ficam **só no navegador**: limpar os dados de navegação
> apaga tudo. Um aviso no topo da página lembra de conectar a planilha (ou de baixar uma cópia
> em Excel, nos navegadores que não gravam direto no arquivo).

### Dados guardados no navegador

- Pode deixar a ferramenta aberta em mais de uma aba: o que é registrado em uma aparece nas
  outras (os dados são mesclados pelo telefone e pelo histórico, e exclusões também são
  sincronizadas).
- Excluiu um cliente sem querer? Clique em **Desfazer** no aviso do rodapé (fica alguns
  segundos na tela).

---

<a id="lgpd"></a>

## 🛡️ LGPD e boas práticas

**Privacidade**

- Todas as mensagens oferecem uma forma de não receber mais contatos.
- Quem pediu para sair fica como **Não deseja contato**, e a ferramenta bloqueia novos envios
  para esse número.
- Em computador compartilhado, use **Configurações → Privacidade → Limpar dados**. Na mesma
  área, baixe uma cópia de segurança; o app lembra quando já faz 30 dias desde a última.

**Para não ter o número bloqueado no WhatsApp**

A ferramenta não envia nada sozinha: quem aperta _Enviar_ é sempre uma pessoa, e é isso que a
mantém dentro das regras do WhatsApp. Mesmo assim, o WhatsApp bloqueia números que recebem
muitas denúncias: mantenha um ritmo humano e fale só com as pessoas da sua lista.

A etapa do WhatsApp mostra quantas mensagens já saíram no dia e avisa ao passar do limite
(**40** por padrão) ou ao enviar fora do horário comercial (**segunda a sexta, 8h às 20h**).
Os dois avisos ficam em **Configurações → Notificações**.

---

<a id="desenvolvedores"></a>

## 💻 Para desenvolvedores

### Rodando o projeto

```bash
npm install
npm run dev       # ambiente de desenvolvimento
npm test          # testes automatizados (Vitest)
npm run lint      # análise estática (oxlint)
npm run format    # formata o código (Prettier, 4 espaços)
npm run build     # gera dist/index.html (arquivo único, abre com dois cliques)
```

### Stack

| Camada     | Tecnologia                                                   |
| ---------- | ------------------------------------------------------------ |
| Interface  | React 19 + TypeScript + styled-components                    |
| Build      | Vite + `vite-plugin-singlefile` (gera um único `.html`)      |
| Gráficos   | ECharts (importação modular)                                 |
| Planilhas  | ExcelJS                                                      |
| Visual     | Ícones Lucide e fonte Inter                                  |
| Qualidade  | Vitest + Testing Library, oxlint, Prettier                   |

### Estrutura

<details>
<summary><b>Ver a árvore de pastas</b></summary>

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
│   │                          importSheet.ts (modelo e importação), files.ts (abrir, gravar, baixar)
│   ├── handleStorage.ts       lembrar a planilha (IndexedDB)
│   └── storageHealth.ts       aviso quando o navegador não consegue salvar
├── hooks/                     useStoredState, useContactRecords, useContactQueue (filas),
│                              useContactFlow, useSpreadsheet, useImportHistory, useKeyDown, useSavedFlag
├── components/                cada componente X.tsx tem os estilos em X.styles.ts
│   ├── layout/                Sidebar, Topbar, NotificationsMenu, avisos do topo
│   ├── pages/                 Home, Clients, Spreadsheets, Reports, Settings
│   ├── dashboard/             Hero, QuickActions, KpiCards, EvolutionChart, ActivityFeed, QueueCard, QueueBar
│   ├── flow/                  ContactFlow e as telas do cadastro (steps/)
│   ├── clients/               ClientDetail, ContactList, ContactListItem
│   ├── spreadsheets/          ImportCard, SpreadsheetPanel
│   ├── settings/              formulários de cada aba e DataPanel
│   ├── charts/                Chart (embrulho do ECharts), chartOptions, ModeToggle
│   └── ui/                    peças básicas: Button, TextField, Card, Badge, Avatar, EventIcon, Stepper...
└── styles/                    tema (vermelho, preto e branco) e estilos globais
```

</details>

### Convenções

- Regras de negócio ficam em `utils/` como **funções puras**, cada uma com seu `.test.ts`.
- Cada componente `X.tsx` tem os estilos ao lado, em `X.styles.ts`.
- Nada de backend: os dados vivem no `localStorage`/IndexedDB e na planilha conectada.

---

<div align="center">
<sub>Feito para a equipe Venngo 🚗</sub>
</div>

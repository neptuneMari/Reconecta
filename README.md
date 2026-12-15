# Reconecta

Aplicação web para recontatar clientes por WhatsApp e e-mail. Roda inteiramente no navegador, sem
servidor: os clientes ficam no IndexedDB e as configurações no `localStorage`.

![Página inicial](docs/painel.png)

![Agendamentos em visão de semana](docs/agenda.png)

## Funcionalidades

- **Contato:** fluxo em etapas que monta a mensagem a partir de blocos configuráveis (saudação,
  apresentação, oferta, saída e chamada) e abre o WhatsApp (web ou aplicativo) ou o e-mail (Gmail,
  Outlook ou cliente padrão) com o texto preenchido. O envio é feito pelo usuário. A existência de
  WhatsApp no número é confirmada manualmente na etapa de contato.
- **Retornos:** mensagens de retorno para quem não respondeu, com intervalo em dias e número máximo
  configuráveis.
- **Clientes:** visões em lista e em quadro por etapa; filtros, busca, tags, ações em massa, ficha com
  histórico, registro de ligações, detecção e junção de cadastros duplicados.
- **Agendamentos:** retornos com data, horário, duração e canal; visões de mês, semana, dia e lista;
  arrastar e soltar; conflitos de horário, feriados nacionais, adiamento e link para o Google Agenda.
- **Avisos:** retornos atrasados, clientes para ligar, sem resposta e interessados, limite diário de
  envios e horário comercial. Lembretes de compromisso por notificação do navegador.
- **Planilhas:** importação de `.xlsx` com pré-visualização, exportação dos clientes, modelo de
  importação, planilha de encaminhados e gravação em uma planilha de controle conectada.
- **Relatórios:** indicadores por período, canal e mensagem, comparação com o período anterior, mapa
  de respostas por horário e exportação em Excel, CSV ou PDF (pela impressão do navegador).
- **Configurações:** dados da empresa, perfil com foto, textos das mensagens com marcadores
  (`{nome}`, `{empresa}`, `{remetente}` e outros), modelos de proposta, modelos por ramo de negócio,
  tema claro ou escuro, avisos e histórico de atividades.
- **Dados:** cópia de segurança completa em JSON (clientes e preferências) com restauração, e senha
  de acesso opcional (PBKDF2 com SHA-256, via Web Crypto).
- **Demonstração:** acessar com `?demo` na URL carrega clientes fictícios em um armazenamento
  separado.

O uso passo a passo está em [docs/GUIA.md](docs/GUIA.md).

## Tecnologias

- React 19 e TypeScript
- Vite (com `vite-plugin-singlefile` no build offline)
- styled-components
- Dexie e `dexie-react-hooks` (IndexedDB)
- ECharts
- ExcelJS
- TanStack Table
- Lucide (ícones) e Inter (`@fontsource/inter`)
- Vitest, Testing Library, jsdom e fake-indexeddb
- oxlint e Prettier

## Execução

Requer Node.js e npm. O workflow de publicação usa Node 22.

```bash
npm install
npm run dev
```

| Comando                 | Descrição                                                   |
| ----------------------- | ----------------------------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento                                 |
| `npm run build`         | Checagem de tipos e build em `dist/`                        |
| `npm run build:offline` | Build em um único arquivo, `dist-offline/index.html`        |
| `npm run preview`       | Serve o build localmente                                    |
| `npm test`              | Testes em modo observação                                   |
| `npm run test:run`      | Testes em execução única                                    |
| `npm run lint`          | oxlint                                                      |
| `npm run format`        | Prettier em `src/`                                          |

A gravação direta na planilha de controle usa a File System Access API (`showSaveFilePicker` e
`showOpenFilePicker`), disponível em navegadores baseados em Chromium. Sem ela, a exportação é feita
por download.

## Estrutura

```
src/
  components/   telas e componentes, agrupados por área
  context/      configurações e ações sobre clientes
  hooks/        hooks de estado e regras de tela
  services/     banco (Dexie), armazenamento, planilhas, cópia de segurança, senha
  styles/       tema e estilos globais
  types/        tipos de cliente e configurações
  utils/        regras em funções puras, com testes ao lado (*.test.ts)
```

O esquema do banco é versionado em `src/services/database.ts` (`database.version(n)`).

## Publicação

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) roda em cada push na `main`:
instala as dependências, executa os testes, gera o build e publica `dist/` no GitHub Pages. Se os
testes falharem, a publicação não acontece.

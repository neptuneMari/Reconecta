# Reconecta

CRM de relacionamento e reativação de clientes. O Reconecta reúne contatos, retornos, tarefas, encaminhamentos e indicadores em uma única interface para facilitar a rotina de atendimento.

[**Acessar o Reconecta**](https://neptunemari.github.io/Reconecta/) · [Guia de uso](docs/GUIA.md) · [Design System](docs/DESIGN-SYSTEM.md) · [Publicação segura](docs/PUBLICACAO.md)

## Sobre o projeto

O sistema auxilia o atendimento de clientes desde a importação dos contatos até o encaminhamento dos interessados para um especialista. As mensagens são preparadas dentro do Reconecta, mas o envio e a confirmação do resultado são realizados pelo atendente.

```mermaid
flowchart LR
    A[Importação ou cadastro] --> B[Organização dos contatos]
    B --> C[WhatsApp, e-mail ou ligação]
    C --> D[Registro e acompanhamento]
    D --> E[Encaminhamento ao especialista]
    D --> F[Indicadores e relatórios]
```

## Funcionalidades

| Módulo | Recursos |
| --- | --- |
| Dashboard | Indicadores, gráficos, filtro por período, funil e personalização do painel. |
| Minha operação | Prioridades, filas de contatos, retornos pendentes, ligações e próximos compromissos. |
| Clientes e leads | Cadastro, edição, pesquisa, filtros, tags, seleção em massa, histórico, bloqueio e identificação de duplicados. |
| Pipeline | Quadro visual de etapas do relacionamento com filtros e acesso à ficha do cliente. |
| Agenda | Visualização mensal, semanal, diária e em lista; retornos, conflitos, reagendamentos e link para o Google Agenda. |
| Tarefas | Lista, tabela e Kanban; prioridades, prazos, responsáveis, vínculo com clientes, subtarefas e modo foco. |
| Especialistas | Acompanhamento de interessados, atribuição de responsáveis e registro de encaminhamentos. |
| Planilhas | Importação com prévia e validação, exportação Excel, modelo de importação e planilha de controle. |
| Relatórios | Indicadores por data, canal e mensagem; comparação entre períodos e exportação Excel, CSV e PDF pela impressão. |
| Configurações | Perfil, empresa, tema, aparência, biblioteca de mensagens, propostas, avisos, segurança e backups. |

O envio de mensagens e a realização de ligações continuam manuais. Não há discador VoIP integrado, confirmação automática de entrega ou autenticação multiusuário em servidor nesta versão.

## Tecnologias

| Área | Tecnologias |
| --- | --- |
| Interface | React, TypeScript, Vite, styled-components, Radix UI, Lucide e Inter |
| Tabelas e visualização | TanStack Table, Apache ECharts e FullCalendar |
| Interação e formulários | dnd-kit, React Hook Form, Zod e Sonner |
| Armazenamento | IndexedDB, Dexie.js e localStorage |
| Planilhas | ExcelJS |
| Qualidade | Vitest, Testing Library, jsdom, fake-indexeddb, Oxlint e Prettier |

## Instalação e desenvolvimento

Utilize o Node.js 22 atualizado e npm, como no workflow de publicação.

```bash
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite, normalmente `http://localhost:5173`.

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run test:run` | Executa os testes automatizados uma vez. |
| `npm test` | Executa os testes em modo observação. |
| `npm run lint` | Analisa a qualidade do código. |
| `npm run format` | Formata os arquivos de `src`. |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/`. |
| `npm run preview` | Abre localmente o build de produção. |
| `npm run build:offline` | Gera um arquivo HTML local em `dist-offline/`. |

WhatsApp, e-mail e outras integrações externas precisam de conexão com a internet, mesmo no build offline. A gravação direta da planilha depende do suporte e das permissões da File System Access API; quando indisponível, use a exportação por download.

### Demonstração e catálogo

- Adicione `?demo` ao endereço para usar uma base fictícia em armazenamento separado.
- No ambiente de desenvolvimento, acesse `?design-system` para conferir os componentes compartilhados. O catálogo inclui volumes de 1.000, 10.000 e 50.000 registros fictícios; não grava esses registros na base de clientes nem substitui testes de desempenho.

## Estrutura do código

```text
reconecta/
├── .github/workflows/     # Testes, build e publicação
├── docs/                  # Guias de uso, componentes e publicação
├── public/                # Recursos estáticos
├── src/
│   ├── components/        # Páginas, módulos e componentes reutilizáveis
│   │   ├── pages/         # Telas principais
│   │   ├── layout/        # Navegação e estrutura da aplicação
│   │   └── ui/            # Design System compartilhado
│   ├── context/           # Configurações e ações compartilhadas
│   ├── hooks/             # Estado e operações de interface
│   ├── services/          # Banco, persistência, planilhas e backups
│   ├── styles/            # Tema, tokens e estilos globais
│   ├── types/             # Tipos e modelos de dados
│   ├── utils/             # Regras de negócio e funções auxiliares
│   ├── App.tsx            # Coordenação das páginas
│   └── main.tsx           # Inicialização
├── package.json
└── package-lock.json
```

## Banco de dados e privacidade

O Reconecta funciona sem back-end próprio. O código é hospedado estaticamente no GitHub Pages, enquanto os registros ficam no navegador utilizado pelo operador.

| Armazenamento | Conteúdo |
| --- | --- |
| IndexedDB (`reconecta-clientes`) | Clientes, respostas, histórico, ligações e retornos. |
| IndexedDB (`reconecta-arquivos`) | Referência à planilha de controle conectada. |
| LocalStorage (`reconecta:*`) | Tarefas, configurações, preferências, modelos e informações de acesso local. |
| Excel e JSON | Cópias exportadas pelo operador para recuperação e análise. |

O esquema do banco é mantido em [`src/services/database.ts`](src/services/database.ts). O acesso aos clientes por meio do sistema é gerenciado principalmente em [`src/hooks/useClientes.ts`](src/hooks/useClientes.ts).

> [!IMPORTANT]
> Antes de atualizar uma instalação em uso, acesse **Configurações → Dados e backups → Cópia completa** e guarde o JSON em um local protegido. Mantenha o endereço, navegador e perfil utilizados originalmente. Sincronizar o código no GitHub não é fazer backup dos registros dos clientes.

A senha opcional protege a abertura da interface, mas não criptografa o banco nem substitui autenticação de servidor. A cópia JSON não inclui a senha de acesso nem a permissão da planilha conectada. A restauração substitui os registros e as configurações abrangidas pela cópia. Nunca publique backups, planilhas com dados reais ou credenciais no repositório.

## Publicação

A configuração em [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) instala as dependências, executa os testes, gera o build e publica `dist/` no GitHub Pages quando a branch `main` é atualizada. Se os testes ou o build falharem, o deploy não prossegue.

Antes de publicar, execute localmente:

```bash
npm run test:run
npm run build
```

Siga o [guia de publicação segura](docs/PUBLICACAO.md) para revisar as alterações, proteger os dados e validar a versão publicada. O repositório deve conter os fontes, o arquivo de lock e a documentação, não as dependências instaladas, builds gerados nem dados de clientes.

## Documentação

- [Guia de uso](docs/GUIA.md): rotina de atendimento e operação.
- [Design System](docs/DESIGN-SYSTEM.md): componentes, estilos e tabelas.
- [Publicação segura](docs/PUBLICACAO.md): backup, Git, validação e atualização.

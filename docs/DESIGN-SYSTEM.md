# Design System do Reconecta

Os componentes compartilhados ficam em `src/components/ui`. O tema, tokens, preferências de aparência e estilos globais ficam em `src/styles`.

## Componentes

| Uso | Componentes |
| --- | --- |
| Estrutura | `Card`, `BentoGrid`, `PainelLateral`, `Modal` |
| Ações | `Button`, `IconButton`, `Tooltip` |
| Formulários | `TextField`, `SelectField`, `DateField`, `SearchField`, `Checkbox`, `Switch` |
| Estados | `EmptyState`, `Esqueleto`, `Notice`, `FeedbackToaster` |
| Tabelas | `TabelaDados`, `TableView`, `tabela.ts`, `TabelaDados.styles.ts` |

Utilize tokens do tema para cores e espaçamentos, props transitórias com prefixo `$` para estilos e nomes acessíveis para ações com ícones. Declare componentes estilizados fora do render. Use estados vazios, de carregamento e erro coerentes com a operação.

## Tabelas

`TabelaDados` concentra a ordenação e paginação com TanStack Table. `TableView` renderiza a estrutura visual e pode receber tabelas de estado controlado, como a lista de clientes. Use `criarColunas`, IDs estáveis, `meta.align` para alinhamento e `meta.truncate` quando necessário. As opções de densidade, pinagem e paginação dependem de como a tabela é configurada.

## Catálogo local

Execute `npm run dev` e abra `http://localhost:5173/?design-system` (ajuste a porta se necessário). O catálogo está disponível apenas em desenvolvimento e permite testar componentes com 1.000, 10.000 ou 50.000 registros fictícios; não grava esses registros na base de clientes. Retire a query da URL e recarregue para voltar à aplicação.

## Validação

Execute `npm run test:run` e `npm run build` antes de publicar. Confira temas claro e escuro, estados de carregamento, filtros, pesquisa, paginação, teclado e responsividade. O catálogo não substitui testes de navegador, medições de desempenho ou auditorias de acessibilidade e segurança.

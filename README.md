# Reconecta

Ferramenta para recontatar clientes antigos pelo WhatsApp e por e-mail. Ela confere se o número tem
WhatsApp, monta a mensagem com o nome do cliente, lembra quem não respondeu e mantém uma planilha do
Excel atualizada. Tudo roda no navegador: nenhum dado de cliente vai para servidor.

Fiz para uma pessoa da família que fazia esse trabalho copiando número por número da planilha. Ela usa
todo dia, e boa parte do que está aqui veio de pedidos dela.

**[Ver a demonstração](https://neptunemari.github.io/Reconecta/?demo)** (48 clientes fictícios, num
espaço separado) · [Abrir a ferramenta](https://neptunemari.github.io/Reconecta/)

![Página inicial com indicadores e a fila do dia](docs/painel.png)

![Agenda de retornos em visão de mês](docs/agenda.png)

## O que faz

- Cadastra e contata clientes pelo WhatsApp ou por e-mail, com textos prontos por ramo de negócio.
- Agenda retornos (dia, horário, canal) e mostra tudo numa agenda de mês, semana, dia e lista.
- Avisa no sino quem está atrasado, quem precisa de ligação e quem não respondeu, com ações rápidas.
- Importa e exporta planilhas do Excel e grava uma planilha de controle conectada.
- Relatórios por período, canal e mensagem, com mapa de calor dos horários de resposta, comparação
  com o período anterior e exportação em Excel, CSV ou PDF.
- Encontra cadastros repetidos, organiza clientes por tags e guarda o histórico de atividades.
- Senha de acesso opcional e cópia de segurança completa, com restauração.

O passo a passo de uso está no [guia](docs/GUIA.md).

## Rodando

```bash
npm install
npm run dev            # ambiente de desenvolvimento
npm test               # testes (Vitest)
npm run lint           # oxlint
npm run build          # site em dist/ (é o que vai para o GitHub Pages)
npm run build:offline  # dist-offline/index.html, um arquivo único que abre sem internet
```

Gravar direto na planilha do Excel precisa do Chrome ou do Edge (File System Access API).

## Stack

React 19, TypeScript, Vite, styled-components, Dexie (IndexedDB), ECharts, ExcelJS e Lucide.
Testes com Vitest, Testing Library e fake-indexeddb.

## Decisões

- **Sem servidor.** Os dados são de clientes reais; ficando no navegador, não saem do computador de
  quem usa. O site fica no GitHub Pages sem custo.
- **Nunca envia sozinha.** A ferramenta abre a conversa com o texto pronto e a pessoa aperta Enviar.
  Automatizar com APIs não oficiais do WhatsApp costuma terminar com o número bloqueado.
- **O pesado é baixado quando usado.** ECharts, ExcelJS e as páginas menos usadas são importados sob
  demanda, e a planilha é montada num Web Worker para a tela não travar com listas grandes.
- **Regras em funções puras.** Ficam em `src/utils/`, cada uma com seu `.test.ts` ao lado. Dados que
  vêm de fora (planilha, backup, banco) passam por `utils/clientes.ts` antes de entrar no sistema.
- **Banco versionado.** Mudou a estrutura? Crie uma nova `database.version(n)` em
  `src/services/database.ts`, sem editar as versões já publicadas.

## Limitações

- Sem a planilha conectada, os dados ficam só naquele navegador.
- Não dá para duas pessoas trabalharem na mesma lista em computadores diferentes.
- A ferramenta não percebe sozinha quando um e-mail volta; é preciso marcar `Não recebe e-mail`.
- Na importação, se a correção de um e-mail deixar ele igual ao de um cliente sem telefone, o cliente
  pode entrar duplicado.

## Publicação

Cada push na `main` roda os testes, gera o build e publica no GitHub Pages pelo
[`deploy.yml`](.github/workflows/deploy.yml). Se um teste falhar, nada é publicado.

---

Feito por Mariane Montanari.

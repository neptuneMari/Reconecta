# Guia de uso do Reconecta

O Reconecta organiza a rotina de contato, retorno e encaminhamento de clientes. Abra o [endereço de publicação](https://neptunemari.github.io/Reconecta/) no seu navegador habitual. Se utiliza os dados reais do sistema, mantenha o mesmo navegador, perfil e endereço.

## Primeiros passos

1. Em **Configurações → Meu perfil**, preencha suas informações.
2. Em **Configurações → Empresa**, defina os dados da empresa e como abrir WhatsApp e e-mail.
3. Revise os textos em **Mensagens automáticas**, **Biblioteca de mensagens** e **Modelos de proposta**.
4. Ajuste os lembretes em **Automações e avisos**.
5. Configure a planilha de controle em **Planilhas**, caso queira uma cópia adicional dos clientes. Para dados reais, mantenha também uma cópia JSON periódica em **Dados e backups**.

## Navegação

| Página | Quando usar |
| --- | --- |
| Dashboard | Analisar indicadores, atividades e resultados por período. |
| Minha operação | Trabalhar prioridades, filas de contatos, retornos e ligações. |
| Clientes e leads | Pesquisar, cadastrar, editar e consultar o histórico dos clientes. |
| Pipeline | Acompanhar os contatos por etapa de relacionamento. |
| Agenda | Consultar e organizar os retornos agendados. |
| Tarefas | Organizar atividades, prazos, prioridades e subtarefas. |
| Especialistas | Atribuir e acompanhar clientes interessados e encaminhados. |
| Planilhas | Importar, exportar e conectar o arquivo Excel de controle. |
| Relatórios | Comparar resultados e exportar indicadores. |
| Configurações | Personalizar o sistema, gerenciar avisos e guardar backups. |

Use `Ctrl + K` para procurar clientes e ações. O sino reúne os avisos habilitados.

## Cadastrar e contatar clientes

Abra **Clientes e leads → Novo cliente** e preencha o nome e as informações de contato disponíveis. Você pode cadastrar telefone, e-mail ou os dois.

- Se houver telefone, a opção de WhatsApp abre a conversa para verificação manual e preparação da mensagem. Confira destinatário e conteúdo antes de enviar.
- Se utilizar e-mail, revise a proposta preparada e abra o aplicativo de e-mail configurado.
- Depois do envio, registre o resultado no Reconecta.
- Se não conseguir contato por mensagem, registre a situação e acompanhe o cliente pela lista de ligações.

A aplicação prepara a comunicação, mas não envia mensagens automaticamente, não verifica contas externas por API e não recebe as respostas de WhatsApp ou e-mail sozinha. Registre cada resposta na ficha do cliente.

## Trabalhar uma lista de contatos

Em **Planilhas**, baixe o modelo, preencha os registros e importe o `.xlsx`. Revise a prévia de importação, erros, sugestões e duplicados antes de confirmar. Os contatos válidos passam à base de clientes.

Na área **Minha operação**, utilize as filas de pendentes e retornos para acompanhar a lista sem perder o histórico. Para quem não respondeu, respeite os intervalos e limites configurados. Se a pessoa pedir para não receber contatos, registre o bloqueio na ficha e interrompa a comunicação.

## Registrar respostas e encaminhamentos

Na ficha do cliente, registre a resposta, as observações, o resultado da ligação ou um próximo retorno. Quando o cliente demonstrar interesse, abra **Especialistas** para registrar o encaminhamento e atribuir o especialista. É possível exportar a lista de encaminhados em Excel. O encaminhamento externo e o fechamento comercial não são automatizados pelo sistema.

## Agendamentos e tarefas

Na **Agenda**, consulte os compromissos por mês, semana, dia ou lista, confirme e reagende retornos conforme necessário. Em **Tarefas**, crie atividades com prazo, categoria, prioridade, responsável e subtarefas. Selecione o cliente quando quiser associar uma atividade à sua ficha. Use a lista, tabela ou quadro Kanban de acordo com a rotina.

## Proteção dos dados

### Planilha de controle

Em **Planilhas**, escolha **Criar nova planilha** ou **Abrir planilha existente**. Quando o navegador tiver suporte e permissão, a aplicação atualiza o arquivo conectado com a base de clientes. Se a planilha estiver aberta no Excel e a gravação falhar, feche o arquivo e utilize **Tentar de novo**. Confira o estado de gravação no painel. Essa planilha é uma proteção adicional para os clientes, não substitui a cópia das tarefas e configurações.

### Cópia completa

1. Acesse **Configurações → Dados e backups**.
2. Clique em **Cópia completa (clientes e configurações)**.
3. Confirme que o JSON foi salvo e guarde-o em local protegido, separado dos arquivos de código.
4. Repita periodicamente e sempre antes de uma publicação.

A cópia contém os clientes e preferências abrangidas pelo armazenamento da aplicação, incluindo as tarefas. A senha local e a permissão de acesso à planilha não fazem parte dela. A planilha de clientes também pode ser exportada separadamente.

> [!WARNING]
> Restaurar um backup substitui os dados atuais. Não restaure uma cópia antiga se os registros estão aparecendo normalmente. Se os dados parecerem ausentes, confira primeiro o endereço, navegador e perfil utilizados. Não utilize **Limpar dados** para atualizar a interface.

Não compartilhe cópias com dados de clientes em repositórios públicos. A senha local restringe a abertura da interface, mas não criptografa os arquivos de backup nem o banco. Para testar funcionalidades sem alterar a base de trabalho, use `?demo`, que utiliza um armazenamento separado de demonstração.

Consulte o [README](../README.md) para desenvolvimento e o [guia de publicação segura](PUBLICACAO.md) antes de atualizar uma instalação em uso.

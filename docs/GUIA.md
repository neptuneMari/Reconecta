# Guia de uso do Reconecta

Como usar a ferramenta no dia a dia. Para rodar o código, veja o [README](../README.md).

## Primeiros passos

Não precisa saber programar.

1. Abra [neptunemari.github.io/Reconecta](https://neptunemari.github.io/Reconecta/) no
   **Google Chrome** ou no **Microsoft Edge** e salve nos favoritos. Precisa ser um dos dois:
   é o que permite gravar direto na planilha do Excel. Para usar sem internet, dá para gerar um
   arquivo único com `npm run build:offline` e abrir o `dist-offline/index.html` com dois
   cliques.

2. No primeiro acesso, a ferramenta pergunta o seu nome e o tipo de negócio. Depois, em
   **Configurações → Empresa**, coloque o nome do negócio, o telefone e, se quiser, a razão
   social. Os textos ficam em **Configurações → Mensagens automáticas** e
   **Modelos de proposta**.

3. Escolha onde o WhatsApp vai abrir, em **Configurações → Empresa → Onde abrir o WhatsApp**. Eu
   recomendo o app do WhatsApp para Windows (pela Microsoft Store), entrando com o número que
   você usa no trabalho: a cada cliente ele só troca de conversa. O WhatsApp Web funciona sem
   instalar nada, mas costuma abrir uma aba nova por cliente, porque não deixa outros sites
   reaproveitarem a aba dele. Na primeira vez, o navegador pergunta se pode abrir o WhatsApp;
   marque para sempre permitir.

4. Deixe o Gmail (ou o Outlook) da empresa aberto no mesmo navegador, para as propostas por
   e-mail.

5. Conecte a planilha de controle em **Planilhas**. É o passo que mais importa, porque é ela que
   guarda a cópia dos dados (explico [aqui](#planilha)).

Depois disso, tudo fica no menu da esquerda (no celular, ele vai para o topo). Em **Início** você
cadastra clientes e vê os contatos do dia. Em **Clientes** fica a lista completa: clicando em
alguém, dá para ver o histórico, registrar resposta e ligação, editar, contatar de novo, bloquear
(e desbloquear) ou excluir. **Agendamentos** mostra os retornos em semana, mês, dia e lista.
**Planilhas** é para importar uma lista, exportar e conectar a planilha de controle.
**Relatórios** mostra o que está funcionando e exporta em Excel, CSV ou PDF. E **Configurações**
tem os seus dados, os da empresa, a aparência, os textos, os avisos, a senha de acesso, o
histórico de atividades e as cópias de segurança.

Para achar alguém rápido, aperte <kbd>Ctrl</kbd> + <kbd>K</kbd> e digite o nome, o telefone ou o
e-mail. O **sino** no topo avisa quando tem cliente esperando retorno, cliente pendente, cliente
para ligar ou planilha desconectada.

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

Abrir a conversa é a única forma de conferir: o WhatsApp não deixa sites perguntarem se um
número tem conta. As ferramentas que prometem fazer isso vão contra as regras dele e podem fazer
o número ser bloqueado, então preferi esse passo a mais.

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
importação de planilhas. Se o cliente pedir para voltar a receber mensagens, use **Desbloquear
contato** na ficha dele.

Se o computador for compartilhado, crie uma senha em **Configurações → Segurança**: ela é pedida
sempre que o Reconecta é aberto numa aba nova. Ou use **Configurações → Privacidade e cópias →
Limpar dados** ao terminar. Na mesma tela dá para baixar uma cópia completa (clientes e
configurações) ou só os clientes em Excel, e restaurar uma cópia depois. A ferramenta lembra você
se já faz 30 dias desde a última.

### Para o WhatsApp não bloquear o número

A ferramenta nunca envia nada sozinha. Quem aperta _Enviar_ é sempre uma pessoa, e é isso que
mantém o uso dentro das regras do WhatsApp.

Mesmo assim, o WhatsApp bloqueia números que recebem muitas denúncias. Então vale manter um
ritmo humano e falar só com as pessoas da sua lista. Para ajudar, a ferramenta mostra quantas
mensagens já saíram no dia e avisa quando você passa de **40** ou quando está enviando fora do
horário comercial (**segunda a sexta, das 8h às 20h**). Os dois limites podem ser ajustados em
**Configurações → Notificações**.


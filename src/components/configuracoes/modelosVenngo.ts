export interface ModeloVenngo {
    id: string;
    name: string;
    channel: 'WhatsApp' | 'E-mail';
    body: string;
    favorite?: boolean;
    subject?: string;
}
export const MODELOS_VENNGO: ModeloVenngo[] = [
    {
        id: 'wa1',
        name: 'Primeiro contato · proposta',
        channel: 'WhatsApp',
        body: `Olá, {nome}! Tudo certo? Aqui é a {remetente}, da {empresa}.
Verificamos que você já utilizou carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Se sim, temos ótimas opções para lhe oferecer!
Caso não tenha interesse no momento ou não queira receber mensagens, é só me avisar que retiro seu contato da base.
Gostaria de receber uma proposta sem compromisso?
Assim já te encaminho para um de nossos especialistas!`,
    },
    {
        id: 'wa2',
        name: 'Primeiro contato · cotação',
        channel: 'WhatsApp',
        body: `Olá, {nome}! Tudo bem por aí? Aqui é a {remetente}, da {empresa}.
Sabemos que você já utilizou carro por assinatura no passado e gostaríamos de saber se está buscando alguma opção nova para rodar. Caso queira conhecer, temos ótimos modelos para apresentar.
Quer que eu te direcione para um especialista montar uma cotação sem compromisso?
(Se não tiver interesse ou não quiser mais contatos, é só avisar que removo seu número da base, combinado?)`,
    },
    {
        id: 'wa3',
        name: 'Primeiro contato · novo modelo',
        channel: 'WhatsApp',
        body: `Oi, {nome}, tudo bem? Me chamo {remetente} e falo aqui da {empresa}.
Vi que você já teve experiência com carro por assinatura e queria saber se você tem interesse em avaliar um novo modelo agora. Temos condições bem legais disponíveis!
Se não fizer sentido no momento ou preferir não receber mensagens, basta me responder aqui que ja tiro seu número da nossa lista.
Posso pedir para um especialista te chamar por aqui com uma proposta sem compromisso?`,
    },
    {
        id: 'wa4',
        name: 'Primeiro contato · especialista',
        channel: 'WhatsApp',
        body: `Oi, {nome}, tudo certo? Aqui é a {remetente}, da {empresa} (carros por assinatura).
Como você já conhece o serviço de assinatura, entrei em contato para saber se tem planos de pegar um carro novo em breve. Temos ótimas alternativas por aqui!
Caso não queira receber mensagens, é só me dar um toque que excluo seu contato da base.
Faz sentido eu te passar para um de nossos especialistas te enviar uma proposta?`,
    },
    {
        id: 'wa5',
        name: 'Primeiro contato · com emojis',
        channel: 'WhatsApp',
        body: `Oi, {nome}, tudo certo? 👋🏻 Aqui é a {remetente}, da {empresa} (carros por assinatura).

Como você já conhece o serviço de assinatura, entrei em contato para saber se tem planos de pegar um carro novo em breve. Temos ótimas alternativas por aqui!
Caso não tenha interesse no momento ou não queira receber mensagens, é só me avisar que retiro seu contato da base.

Faz sentido eu te passar para um de nossos especialistas te enviar uma proposta? 🚗`,
    },
    {
        id: 'email1',
        name: 'Reativação por e-mail',
        channel: 'E-mail',
        subject: 'Carro por assinatura | {empresa}',
        body: `Olá, {nome}! Tudo bem?
Meu nome é {remetente} e falo em nome da {empresa} (especialista em carros por assinatura).

Verificamos que você já utilizou o serviço de carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Caso esteja avaliando voltar a assinar, temos ótimas opções e condições disponíveis para lhe apresentar.
Se fizer sentido para o seu momento atual, basta responder este e-mail informando o melhor número para contato, que já direciono você para um de nossos especialistas montar uma proposta personalizada e sem compromisso.

Caso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base imediatamente.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | {razaoSocial}`,
    },
];

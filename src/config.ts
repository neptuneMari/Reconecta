import type { AppSettings } from './types/settings';

export const DEFAULT_SETTINGS: AppSettings = {
    company: {
        name: 'Venngo',
        senderName: 'Pamela',
        website: 'www.venngo.com.br',
        contactPhone: '',
    },
    emailProvider: 'gmail',
    whatsappTarget: 'web',
    messages: {
        greetings: [
            'Olá, {nome}! Tudo certo? 👋🏻',
            'Olá, {nome}! Tudo bem por aí? 👋🏻',
            'Oi, {nome}, tudo bem? 👋🏻',
            'Oi, {nome}, tudo certo? 👋🏻',
        ],
        introductions: [
            'Aqui é a {remetente}, da {empresa}.',
            'Me chamo {remetente} e falo aqui da {empresa}.',
            'Aqui é a {remetente}, da {empresa} (carros por assinatura).',
        ],
        offers: [
            'Verificamos que você já utilizou carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Se sim, temos ótimas opções para te oferecer!',
            'Sabemos que você já utilizou carro por assinatura no passado e gostaríamos de saber se está buscando alguma opção nova para rodar. Caso queira conhecer, temos ótimos modelos para apresentar.',
            'Vi que você já teve experiência com carro por assinatura e queria saber se você tem interesse em avaliar um novo modelo agora. Temos condições bem legais disponíveis!',
            'Como você já conhece o serviço de assinatura, entrei em contato para saber se tem planos de pegar um carro novo em breve. Temos ótimas alternativas por aqui!',
        ],
        optOuts: [
            'Caso não tenha interesse no momento ou não queira receber mensagens, é só me avisar que retiro seu contato da base.',
            'Se não tiver interesse ou não quiser mais contatos, é só avisar que removo seu número da base, combinado?',
            'Se não fizer sentido no momento ou preferir não receber mensagens, basta me responder aqui que já tiro seu número da nossa lista.',
            'Caso não queira receber mensagens, é só me dar um toque que excluo seu contato da base.',
        ],
        callsToAction: [
            'Gostaria de receber uma proposta sem compromisso? Assim já te encaminho para um de nossos especialistas! 🚗',
            'Quer que eu te direcione para um especialista montar uma proposta sem compromisso? 🚗',
            'Posso pedir para um especialista te chamar por aqui com uma proposta sem compromisso? 🚗',
            'Faz sentido eu te passar para um de nossos especialistas te enviar uma proposta? 🚗',
        ],
        closings: [],
    },
    followUpMessages: [
        'Oi, {nome}, tudo bem? 👋🏻 Aqui é a {remetente}, da {empresa}.\n\nPassando só para saber se você viu minha mensagem sobre carro por assinatura. Se tiver interesse, peço para um especialista te enviar uma proposta sem compromisso. 🚗\n\nSe preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
        'Olá, {nome}! Tudo certo? 👋🏻 É a {remetente}, da {empresa}, de novo.\n\nAinda faz sentido conversarmos sobre um carro por assinatura? Se quiser, te passo para um de nossos especialistas montar uma proposta. 🚗\n\nCaso não tenha interesse ou prefira não receber mensagens, é só responder aqui que removo seu número da lista.',
        'Oi, {nome}! 👋🏻 Aqui é a {remetente}, da {empresa}.\n\nSó para não deixar nossa conversa sem retorno: temos ótimas condições em carro por assinatura, quer conhecer? 🚗\n\nSe não fizer sentido agora ou preferir não receber mensagens, basta me avisar que excluo seu contato da base.',
    ],
    proposals: [
        {
            id: 'retomar-assinatura',
            name: 'Voltar a ter carro por assinatura',
            subject: 'Que tal voltar a ter um carro por assinatura? | {empresa}',
            body: `Olá, {nome}! Tudo bem?
Meu nome é {remetente} e falo em nome da {empresa} (especialista em carros por assinatura).

Verificamos que você já utilizou o serviço de carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Caso esteja avaliando voltar a assinar, temos ótimas opções e condições disponíveis para lhe apresentar.
Se fizer sentido para o seu momento atual, basta responder este e-mail informando o melhor número para contato, que já direciono você para um de nossos especialistas montar uma proposta personalizada e sem compromisso.

Caso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base imediatamente.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | Venngo Gestão e Consultoria Ltda.
{linhaTelefone}`,
        },
    ],
    activeProposalId: 'retomar-assinatura',
    notifications: {
        followUpEnabled: true,
        followUpDays: 3,
        maxFollowUps: 2,
        pendingEnabled: true,
        interestedEnabled: true,
        spreadsheetEnabled: true,
        dailyLimit: 40,
        businessHoursEnabled: true,
    },
};

export const OPT_OUT_REASON = 'Cliente pediu para não ser contatado';

export const FAILURE_REASONS = [
    'Número sem WhatsApp e cliente sem e-mail',
    OPT_OUT_REASON,
    'Número inválido ou de outra pessoa',
] as const;

export type FailureReason = (typeof FAILURE_REASONS)[number];

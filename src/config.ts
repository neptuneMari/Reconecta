import type { Configuracoes } from './types/configuracoes';

export const CONFIGURACOES_PADRAO: Configuracoes = {
    company: {
        name: 'Minha Empresa',
        legalName: '',
        senderName: '',
        website: '',
        contactPhone: '',
    },
    emailProvider: 'gmail',
    whatsappTarget: 'web',
    messages: {
        greetings: [
            'Olá, {nome}! Tudo certo?',
            'Olá, {nome}! Tudo bem por aí?',
            'Oi, {nome}, tudo bem?',
            'Oi, {nome}, tudo certo?',
        ],
        introductions: [
            'Aqui é a {remetente}, da {empresa}.',
            'Me chamo {remetente} e falo aqui da {empresa}.',
            'Aqui é a {remetente}, do atendimento da {empresa}.',
        ],
        offers: [
            'Como você já foi nosso cliente, lembrei de você: temos novidades e condições bem legais para quem quer voltar.',
            'Você já conhece o nosso trabalho, então queria saber se posso te mostrar o que temos de novo. Tem opções ótimas!',
            'Vi que você já foi nosso cliente e queria saber se tem interesse em conhecer as novidades. Temos condições especiais disponíveis!',
            'Faz um tempo que não conversamos, então entrei em contato para saber se faz sentido retomarmos. Temos ótimas alternativas por aqui!',
        ],
        optOuts: [
            'Caso não tenha interesse no momento ou não queira receber mensagens, é só me avisar que retiro seu contato da base.',
            'Se não tiver interesse ou não quiser mais contatos, é só avisar que removo seu número da base, combinado?',
            'Se não fizer sentido no momento ou preferir não receber mensagens, basta me responder aqui que já tiro seu número da nossa lista.',
            'Caso não queira receber mensagens, é só me dar um toque que excluo seu contato da base.',
        ],
        callsToAction: [
            'Gostaria de receber uma proposta sem compromisso? Assim já te encaminho para um de nossos especialistas!',
            'Quer que eu te direcione para um especialista montar uma proposta sem compromisso?',
            'Posso pedir para um especialista te chamar por aqui com uma proposta sem compromisso?',
            'Faz sentido eu te passar para um de nossos especialistas te enviar uma proposta?',
        ],
        closings: [],
    },
    followUpMessages: [
        'Oi, {nome}, tudo bem? Aqui é a {remetente}, da {empresa}.\nPassando só para saber se você viu minha última mensagem. Se tiver interesse, peço para um especialista te enviar uma proposta sem compromisso.\nSe preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
        'Olá, {nome}! Tudo certo? É a {remetente}, da {empresa}, de novo.\nAinda faz sentido conversarmos? Se quiser, te passo para um de nossos especialistas montar uma proposta.\nCaso não tenha interesse ou prefira não receber mensagens, é só responder aqui que removo seu número da lista.',
        'Oi, {nome}! Aqui é a {remetente}, da {empresa}.\nSó para não deixar nossa conversa sem retorno: temos condições especiais para quem já foi cliente, quer conhecer?\nSe não fizer sentido agora ou preferir não receber mensagens, basta me avisar que excluo seu contato da base.',
    ],
    followUpEmail: {
        subject: 'Conseguiu ver nossa proposta? | {empresa}',
        body: `Olá, {nome}! Tudo bem?

Aqui é {remetente}, da {empresa}. Passando só para saber se você viu meu último e-mail.
Se tiver interesse, é só responder com o melhor número para contato que um de nossos especialistas te envia uma proposta sem compromisso.

Caso não tenha interesse ou prefira não receber nossas comunicações, basta responder avisando que removemos o seu contato da nossa base.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | {razaoSocial}
{linhaTelefone}`,
    },
    proposals: [
        {
            id: 'retomar-contato',
            name: 'Retomar contato com ex-clientes',
            subject: 'Temos novidades para você | {empresa}',
            body: `Olá, {nome}! Tudo bem?
Meu nome é {remetente} e falo em nome da {empresa}.

Como você já foi nosso cliente, pensamos em você: temos novidades e condições especiais que podem fazer sentido para você agora.
Se tiver interesse, é só responder este e-mail com o melhor número para contato. Um de nossos especialistas prepara uma proposta personalizada e sem compromisso.

Caso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base imediatamente.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | {razaoSocial}
{linhaTelefone}`,
        },
    ],
    activeProposalId: 'retomar-contato',
    notifications: {
        followUpEnabled: true,
        scheduledEnabled: true,
        specialistReviewEnabled: false,
        followUpDays: 3,
        maxFollowUps: 2,
        pendingEnabled: true,
        interestedEnabled: true,
        spreadsheetEnabled: true,
        dailyLimit: 40,
        businessHoursEnabled: true,
        reminderMinutes: 15,
        newContactsEnabled: true,
        responsesEnabled: true,
    },
    perfil: { cargo: '', email: '', telefone: '' },
};

export const OPT_OUT_REASON = 'Cliente pediu para não ser contatado';

export const MOTIVOS_FALHA = [
    'Número sem WhatsApp e cliente sem e-mail',
    OPT_OUT_REASON,
    'Número inválido ou de outra pessoa',
] as const;

export type MotivoFalha = (typeof MOTIVOS_FALHA)[number];

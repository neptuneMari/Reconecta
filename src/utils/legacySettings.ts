import type { MessageBlocks } from '../types/settings';

export const LEGACY_PROPOSAL_BODIES: Record<string, string[]> = {
    'retomar-assinatura': [
        `Olá, {nome},

Espero que esteja bem.

Escrevemos em nome da equipe da {empresa}. Como você já foi nosso cliente, gostaríamos de saber se tem interesse em retomar o plano de carro por assinatura.

Atualizamos nossas condições e podemos preparar uma proposta personalizada, de acordo com as suas necessidades atuais.

Se fizer sentido para você, basta responder este e-mail para que possamos enviar os detalhes ou agendar uma conversa no horário de sua preferência.

Se não desejar receber novos contatos da {empresa}, responda com "SAIR" e não enviaremos novas mensagens.

Atenciosamente,
{assinatura}
{site}`,
        `Olá, {nome},

Espero que esteja bem.

{apresentacao} Como você já foi nosso cliente, gostaríamos de saber se tem interesse em retomar o plano de carro por assinatura.

Atualizamos nossas condições e podemos preparar uma proposta personalizada, de acordo com as suas necessidades atuais.

Se fizer sentido para você, basta responder este e-mail para que possamos enviar os detalhes ou agendar uma conversa no horário de sua preferência.

{contato}

Se não desejar receber novos contatos da {empresa}, responda com "SAIR" e não enviaremos novas mensagens.

Atenciosamente,
{assinatura}
{site}`,
    ],
};

LEGACY_PROPOSAL_BODIES['retomar-assinatura'].push(`Olá, {nome},

Espero que esteja bem.

{apresentacao} Como você já teve um carro por assinatura, gostaríamos de saber se tem interesse em voltar a ter um, agora com a {empresa}.

Podemos preparar uma proposta personalizada, de acordo com as suas necessidades atuais.

Se fizer sentido para você, basta responder este e-mail para que possamos enviar os detalhes ou agendar uma conversa no horário de sua preferência.

{contato}

Se não desejar receber novos contatos da {empresa}, responda com "SAIR" e não enviaremos novas mensagens.

Atenciosamente,
{assinatura}
{site}`);

// Texto padrão usado até dezembro de 2026.
LEGACY_PROPOSAL_BODIES['retomar-assinatura'].push(`Olá, {nome}! Tudo bem?
Meu nome é {remetente} e falo em nome da {empresa} (especialista em carros por assinatura).

Verificamos que você já utilizou o serviço de carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Caso esteja avaliando voltar a assinar, temos ótimas opções e condições disponíveis para lhe apresentar.
Se fizer sentido para o seu momento atual, basta responder este e-mail informando o melhor número para contato, que já direciono você para um de nossos especialistas montar uma proposta personalizada e sem compromisso.

Caso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base imediatamente.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | Venngo Gestão e Consultoria Ltda.
{linhaTelefone}`);

// Texto padrão com a razão social escrita direto (antes do campo {razaoSocial}).
LEGACY_PROPOSAL_BODIES['retomar-assinatura'].push(`Olá, {nome}! Tudo bem?
Aqui é {remetente}, da {empresa}, especialista em carros por assinatura.

Como você já teve um carro por assinatura, pensamos em você: temos modelos novos e condições que podem fazer sentido se estiver pensando em voltar a assinar.

Se tiver interesse, é só responder este e-mail com o melhor número para contato. Um de nossos especialistas prepara uma proposta personalizada e sem compromisso.

Se preferir não receber nossas mensagens, basta responder avisando, e removemos o seu contato da nossa base.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | Venngo Gestão e Consultoria Ltda.
{linhaTelefone}`);

export const LEGACY_PROPOSAL_NAMES: Record<string, string[]> = {
    'retomar-assinatura': ['Retomar assinatura'],
};
export const LEGACY_PROPOSAL_SUBJECTS: Record<string, string[]> = {
    'retomar-assinatura': ['Proposta para retomar seu plano de carro por assinatura | {empresa}'],
};

export const LEGACY_OFFERS: string[][] = [
    [
        'Como você já foi nosso cliente, gostaríamos de saber se tem interesse em retomar o plano de carro por assinatura.',
        'Atualizamos as condições do plano de carro por assinatura e gostaríamos de saber se você tem interesse em voltar a ser nosso cliente.',
        'Você já utilizou nossos serviços e, por isso, gostaríamos de apresentar as condições atuais do plano de carro por assinatura.',
        'Gostaríamos de saber se, neste momento, faz sentido para você retomar o plano de carro por assinatura.',
    ],
    [
        'Verificamos que você já utilizou carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Se sim, temos ótimas opções para lhe oferecer!',
        'Sabemos que você já utilizou carro por assinatura no passado e gostaríamos de saber se está buscando alguma opção nova para rodar. Caso queira conhecer, temos ótimos modelos para apresentar.',
        'Vi que você já teve experiência com carro por assinatura e queria saber se você tem interesse em avaliar um novo modelo agora. Temos condições bem legais disponíveis!',
        'Como você já conhece o serviço de assinatura, entrei em contato para saber se tem planos de pegar um carro novo em breve. Temos ótimas alternativas por aqui!',
    ],
];

const EQUIPE_MESSAGES: MessageBlocks = {
    greetings: [
        'Olá, {nome}, tudo bem?',
        '{saudacao}, {nome}. Tudo bem?',
        '{saudacao}, {nome}! Espero que esteja bem.',
        'Olá, {nome}! Espero que esteja tudo bem.',
    ],
    introductions: [
        'Aqui é da equipe comercial da {empresa}.',
        'Entramos em contato em nome da {empresa}.',
        'Falamos da equipe de atendimento da {empresa}.',
    ],
    offers: [
        'Como você já teve um carro por assinatura, gostaríamos de saber se tem interesse em voltar a ter um, agora com a {empresa}.',
        'Você já conhece as vantagens do carro por assinatura, e gostaríamos de apresentar as condições da {empresa} para você voltar a ter um.',
        'Gostaríamos de saber se, neste momento, faz sentido para você voltar a ter um carro por assinatura. A {empresa} tem condições que podem te interessar.',
        'Como você já usou carro por assinatura, queremos saber se teria interesse em conhecer o plano da {empresa}.',
    ],
    callsToAction: [
        'Se fizer sentido, preparamos uma proposta personalizada, sem compromisso.',
        'Se desejar, apresentamos os detalhes por aqui mesmo.',
        'Se preferir, podemos agendar um horário para conversar.',
        'Ficamos à disposição para esclarecer qualquer dúvida.',
    ],
    optOuts: [
        'Caso não deseje receber novos contatos, basta nos informar.',
        'Se preferir não receber mensagens da {empresa}, é só responder "SAIR".',
        'Se não quiser mais receber nossas mensagens, basta nos avisar.',
    ],
    closings: ['Agradecemos a atenção.', 'Agradecemos pelo seu tempo.', 'Agradecemos desde já.'],
};

// Textos padrão antes de ganharem emojis.
export const WITHOUT_EMOJI_MESSAGES: MessageBlocks = {
    greetings: [
        'Olá, {nome}! Tudo certo?',
        'Olá, {nome}! Tudo bem por aí?',
        'Oi, {nome}, tudo bem?',
        'Oi, {nome}, tudo certo?',
    ],
    introductions: [
        'Aqui é a {remetente}, da {empresa}.',
        'Me chamo {remetente} e falo aqui da {empresa}.',
        'Aqui é a {remetente}, da {empresa} (carros por assinatura).',
    ],
    offers: [
        'Verificamos que você já utilizou carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Se sim, temos ótimas opções para lhe oferecer!',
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
        'Gostaria de receber uma proposta sem compromisso? Assim já te encaminho para um de nossos especialistas!',
        'Quer que eu te direcione para um especialista montar uma proposta sem compromisso?',
        'Posso pedir para um especialista te chamar por aqui com uma proposta sem compromisso?',
        'Faz sentido eu te passar para um de nossos especialistas te enviar uma proposta?',
    ],
    closings: [],
};

export const WITHOUT_EMOJI_FOLLOW_UPS: string[] = [
    'Oi, {nome}, tudo bem? Aqui é a {remetente}, da {empresa}. Passando só para saber se você viu minha mensagem sobre carro por assinatura. Se tiver interesse, peço para um especialista te enviar uma proposta sem compromisso. Se preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
    'Olá, {nome}! Tudo certo? É a {remetente}, da {empresa}, de novo. Ainda faz sentido conversarmos sobre um carro por assinatura? Se quiser, te passo para um de nossos especialistas montar uma proposta. Caso não tenha interesse ou prefira não receber mensagens, é só responder aqui que removo seu número da lista.',
    'Oi, {nome}! Aqui é a {remetente}, da {empresa}. Só para não deixar nossa conversa sem retorno: temos ótimas condições em carro por assinatura, quer conhecer? Se não fizer sentido agora ou preferir não receber mensagens, basta me avisar que excluo seu contato da base.',
];

const withFixedName = (text: string) => text.replaceAll('{remetente}', 'Pamela');
const withCotacao = (text: string) => text.replaceAll('montar uma proposta', 'montar uma cotação');

const mapMessages = (map: (text: string) => string): MessageBlocks =>
    Object.fromEntries(
        Object.entries(WITHOUT_EMOJI_MESSAGES).map(([key, items]) => [key, items.map(map)]),
    ) as unknown as MessageBlocks;

const SIGNATURE_WITHOUT_PHONE_BODY = `Olá, {nome}! Tudo bem?
Meu nome é {remetente} e falo em nome da {empresa} (especialista em carros por assinatura).

Verificamos que você já utilizou o serviço de carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Caso esteja avaliando voltar a assinar, temos ótimas opções e condições disponíveis para lhe apresentar.
Se fizer sentido para o seu momento atual, basta responder este e-mail informando o melhor número para contato, que já direciono você para um de nossos especialistas montar uma proposta personalizada e sem compromisso.

Caso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base imediatamente.

Atenciosamente,
{remetente}
Atendimento e Relacionamento | Venngo Gestão e Consultoria Ltda.`;

LEGACY_PROPOSAL_BODIES['retomar-assinatura'].push(
    SIGNATURE_WITHOUT_PHONE_BODY,
    withFixedName(SIGNATURE_WITHOUT_PHONE_BODY),
);

export const LEGACY_MESSAGE_SETS: MessageBlocks[] = [
    EQUIPE_MESSAGES,
    WITHOUT_EMOJI_MESSAGES,
    mapMessages((text) => withFixedName(withCotacao(text))),
    mapMessages(withCotacao),
];

export const LEGACY_FOLLOW_UPS: string[][] = [
    [
        'Olá, {nome}! Passando para saber se você viu nossa mensagem sobre o plano de carro por assinatura da {empresa}. Se tiver interesse, preparamos uma proposta sem compromisso. Se preferir não receber mais contatos, é só responder "SAIR".',
        '{saudacao}, {nome}. Tudo bem? Retomando nosso contato: ainda faz sentido conversarmos sobre o plano de carro por assinatura? Caso não deseje novos contatos, basta nos avisar.',
        'Oi, {nome}, tudo certo? Só para não deixar nossa conversa sem retorno: se quiser, envio as condições atuais do plano de carro por assinatura. Se não quiser mais receber mensagens da {empresa}, é só responder "SAIR".',
    ],
    WITHOUT_EMOJI_FOLLOW_UPS,
    WITHOUT_EMOJI_FOLLOW_UPS.map(withCotacao),
];

// Ofertas do WhatsApp até dezembro de 2026 ("Verificamos que você já utilizou…").
LEGACY_OFFERS.push([
    'Verificamos que você já utilizou carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Se sim, temos ótimas opções para te oferecer!',
    'Sabemos que você já utilizou carro por assinatura no passado e gostaríamos de saber se está buscando alguma opção nova para rodar. Caso queira conhecer, temos ótimos modelos para apresentar.',
    'Vi que você já teve experiência com carro por assinatura e queria saber se você tem interesse em avaliar um novo modelo agora. Temos condições bem legais disponíveis!',
    'Como você já conhece o serviço de assinatura, entrei em contato para saber se tem planos de pegar um carro novo em breve. Temos ótimas alternativas por aqui!',
]);

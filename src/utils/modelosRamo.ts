import { CONFIGURACOES_PADRAO } from '../config';
import type { Configuracoes, BlocosMensagem, ModeloProposta } from '../types/configuracoes';

export interface ModeloRamo {
    id: string;
    label: string;
    description: string;
    introductions: string[];
    offers: string[];
    callsToAction: string[];
    followUps: string[];
    proposal: Omit<ModeloProposta, 'id'>;
}

const signature = `Atenciosamente,
{remetente}
Atendimento e Relacionamento | {razaoSocial}
{linhaTelefone}`;

const optOutLine =
    'Caso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base imediatamente.';

const email = (opening: string, offer: string, next: string): string =>
    `Olá, {nome}! Tudo bem?
${opening}

${offer}
${next}

${optOutLine}

${signature}`;

const followUp = (intro: string, middle: string, close: string): string => `${intro}\n${middle}\n${close}`;

const generic = CONFIGURACOES_PADRAO;

export const MODELOS_RAMO: ModeloRamo[] = [
    {
        id: 'generico',
        label: 'Qualquer negócio',
        description: 'Textos neutros, para adaptar depois.',
        introductions: generic.messages.introductions,
        offers: generic.messages.offers,
        callsToAction: generic.messages.callsToAction,
        followUps: generic.followUpMessages,
        proposal: generic.proposals[0],
    },
    {
        id: 'carros',
        label: 'Carros por assinatura',
        description: 'Para quem já teve um carro por assinatura.',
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
        callsToAction: [
            'Gostaria de receber uma proposta sem compromisso? Assim já te encaminho para um de nossos especialistas!',
            'Quer que eu te direcione para um especialista montar uma cotação sem compromisso?',
            'Posso pedir para um especialista te chamar por aqui com uma proposta sem compromisso?',
            'Faz sentido eu te passar para um de nossos especialistas te enviar uma proposta?',
        ],
        followUps: [
            followUp(
                'Oi, {nome}, tudo bem? Aqui é a {remetente}, da {empresa}.',
                'Passando só para saber se você viu minha mensagem sobre carro por assinatura. Se tiver interesse, peço para um especialista te enviar uma proposta sem compromisso.',
                'Se preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
            ),
            followUp(
                'Olá, {nome}! Tudo certo? É a {remetente}, da {empresa}, de novo.',
                'Ainda faz sentido conversarmos sobre um carro por assinatura? Se quiser, te passo para um de nossos especialistas montar uma proposta.',
                'Caso não tenha interesse ou prefira não receber mensagens, é só responder aqui que removo seu número da lista.',
            ),
        ],
        proposal: {
            name: 'Voltar a ter carro por assinatura',
            subject: 'Que tal voltar a ter um carro por assinatura? | {empresa}',
            body: email(
                'Meu nome é {remetente} e falo em nome da {empresa} (especialista em carros por assinatura).',
                'Verificamos que você já utilizou o serviço de carro por assinatura anteriormente e gostaríamos de saber se tem interesse em conhecer um novo modelo. Caso esteja avaliando voltar a assinar, temos ótimas opções e condições disponíveis para lhe apresentar.',
                'Se fizer sentido para o seu momento atual, basta responder este e-mail informando o melhor número para contato, que já direciono você para um de nossos especialistas montar uma proposta personalizada e sem compromisso.',
            ),
        },
    },
    {
        id: 'clinica',
        label: 'Clínica ou consultório',
        description: 'Lembrar pacientes de retornos e check-ups.',
        introductions: [
            'Aqui é a {remetente}, da {empresa}.',
            'Me chamo {remetente} e falo da recepção da {empresa}.',
        ],
        offers: [
            'Vi que já faz um tempo desde a sua última consulta com a gente e queria saber como você está.',
            'Estamos organizando a agenda dos próximos dias e lembrei de você, que já é paciente da casa.',
            'Passando para lembrar que manter as consultas de rotina em dia faz toda a diferença.',
        ],
        callsToAction: [
            'Quer que eu veja um horário para você?',
            'Posso te mandar os horários disponíveis desta semana?',
            'Gostaria de agendar um retorno? É só me dizer o melhor dia.',
        ],
        followUps: [
            followUp(
                'Oi, {nome}, tudo bem? Aqui é a {remetente}, da {empresa}.',
                'Só passando para saber se você viu minha mensagem sobre o seu retorno. Ainda temos horários livres esta semana.',
                'Se preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
            ),
        ],
        proposal: {
            name: 'Lembrete de retorno',
            subject: 'Que tal agendar o seu retorno? | {empresa}',
            body: email(
                'Aqui é {remetente}, da {empresa}.',
                'Já faz um tempo desde a sua última consulta com a gente, e manter o acompanhamento em dia é importante.',
                'Se quiser agendar, é só responder este e-mail com os melhores dias e horários para você. Nós confirmamos o horário em seguida.',
            ),
        },
    },
    {
        id: 'academia',
        label: 'Academia ou estúdio',
        description: 'Trazer de volta alunos que pararam.',
        introductions: [
            'Aqui é a {remetente}, da {empresa}.',
            'Me chamo {remetente} e falo aqui da {empresa}.',
        ],
        offers: [
            'Sentimos sua falta por aqui! Temos turmas e horários novos que podem combinar com a sua rotina.',
            'Como você já treinou com a gente, queria te contar que estamos com condições especiais para quem quer voltar.',
            'Lembrei de você: começamos uma nova fase na {empresa}, com aulas novas e horários mais flexíveis.',
        ],
        callsToAction: [
            'Que tal agendar uma aula experimental, sem compromisso?',
            'Quer que eu te mande os horários e as condições para voltar?',
            'Posso reservar uma aula para você esta semana?',
        ],
        followUps: [
            followUp(
                'Oi, {nome}! Aqui é a {remetente}, da {empresa}.',
                'Passando de novo para saber se você quer voltar a treinar com a gente. A aula experimental continua de pé!',
                'Se preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
            ),
        ],
        proposal: {
            name: 'Volte a treinar',
            subject: 'Sentimos sua falta, {nome}! | {empresa}',
            body: email(
                'Aqui é {remetente}, da {empresa}.',
                'Como você já treinou com a gente, queríamos te convidar para voltar: temos turmas novas, horários mais flexíveis e condições especiais para ex-alunos.',
                'Se tiver interesse, responda este e-mail e reservamos uma aula experimental para você, sem compromisso.',
            ),
        },
    },
    {
        id: 'imobiliaria',
        label: 'Imobiliária',
        description: 'Reaquecer quem já procurou imóvel.',
        introductions: [
            'Aqui é a {remetente}, da {empresa}.',
            'Me chamo {remetente} e cuido dos atendimentos da {empresa}.',
        ],
        offers: [
            'Você já conversou com a gente sobre imóveis, e entraram novas opções que combinam com o que você procurava.',
            'Lembrei de você: chegaram imóveis novos na região que você tinha interesse.',
            'Como você já buscou imóvel com a gente, queria saber se ainda está procurando. Temos novidades!',
        ],
        callsToAction: [
            'Quer que eu te mande algumas opções por aqui?',
            'Posso separar uma seleção de imóveis para você ver com calma?',
            'Que tal agendarmos uma visita esta semana?',
        ],
        followUps: [
            followUp(
                'Oi, {nome}! Aqui é a {remetente}, da {empresa}.',
                'Só para saber se você viu minha mensagem. Ainda está procurando imóvel? Posso te mandar as opções novas.',
                'Se preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
            ),
        ],
        proposal: {
            name: 'Novos imóveis para você',
            subject: 'Separamos imóveis com o seu perfil | {empresa}',
            body: email(
                'Aqui é {remetente}, da {empresa}.',
                'Você já conversou com a gente sobre imóveis, e chegaram novas opções que combinam com o que você procurava.',
                'Se quiser ver, responda este e-mail e eu te envio uma seleção, ou agendamos uma visita no melhor horário para você.',
            ),
        },
    },
    {
        id: 'cursos',
        label: 'Escola ou cursos',
        description: 'Convidar ex-alunos para novas turmas.',
        introductions: [
            'Aqui é a {remetente}, da {empresa}.',
            'Me chamo {remetente} e falo da secretaria da {empresa}.',
        ],
        offers: [
            'Como você já estudou com a gente, queria te contar que abrimos novas turmas.',
            'Lembrei de você: temos cursos novos que continuam de onde você parou.',
            'Estamos com condições especiais para ex-alunos nas próximas turmas.',
        ],
        callsToAction: [
            'Quer que eu te mande as datas e os valores?',
            'Posso reservar uma vaga para você?',
            'Gostaria de conhecer a programação das novas turmas?',
        ],
        followUps: [
            followUp(
                'Oi, {nome}! Aqui é a {remetente}, da {empresa}.',
                'Passando para lembrar que as inscrições para as novas turmas estão abertas. Quer que eu reserve uma vaga?',
                'Se preferir não receber mais mensagens, é só me avisar que retiro seu contato da base.',
            ),
        ],
        proposal: {
            name: 'Novas turmas',
            subject: 'Novas turmas abertas para ex-alunos | {empresa}',
            body: email(
                'Aqui é {remetente}, da {empresa}.',
                'Como você já estudou com a gente, queríamos te convidar para as novas turmas, com condições especiais para ex-alunos.',
                'Se tiver interesse, responda este e-mail e enviamos as datas, os valores e a programação completa.',
            ),
        },
    },
];

export const getPropostaDoRamoId = (presetId: string): string => `ramo-${presetId}`;

const PRESET_PROPOSAL_IDS = new Set([
    ...MODELOS_RAMO.map(({ id }) => getPropostaDoRamoId(id)),
    ...CONFIGURACOES_PADRAO.proposals.map(({ id }) => id),
]);

export const applyModeloRamo = (
    configuracoes: Configuracoes,
    presetId: string,
): Pick<Configuracoes, 'messages' | 'followUpMessages' | 'proposals' | 'activeProposalId'> => {
    const preset = MODELOS_RAMO.find(({ id }) => id === presetId) ?? MODELOS_RAMO[0];
    const proposal: ModeloProposta = { ...preset.proposal, id: getPropostaDoRamoId(preset.id) };
    const messages: BlocosMensagem = {
        ...configuracoes.messages,
        introductions: preset.introductions,
        offers: preset.offers,
        callsToAction: preset.callsToAction,
    };

    return {
        messages,
        followUpMessages: preset.followUps,
        proposals: [proposal, ...configuracoes.proposals.filter(({ id }) => !PRESET_PROPOSAL_IDS.has(id))],
        activeProposalId: proposal.id,
    };
};

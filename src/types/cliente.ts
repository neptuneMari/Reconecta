export type CanalContato = 'WhatsApp' | 'E-mail' | 'Nenhum';

export const STATUS_CONTATO = [
    'Pendente',
    'WhatsApp enviado',
    'E-mail enviado',
    'Sem contato',
    'Não deseja contato',
    'Lead não qualificado',
] as const;

export type StatusContato = (typeof STATUS_CONTATO)[number];

export const RESPOSTAS_CLIENTE = [
    'Aguardando resposta',
    'Interessado',
    'Pediu para entrar em contato depois',
    'Encaminhado ao especialista',
    'Não interessado',
    'Não recebe e-mail',
] as const;

export type RespostaCliente = (typeof RESPOSTAS_CLIENTE)[number];

export const CONTATO_DEPOIS: RespostaCliente = 'Pediu para entrar em contato depois';

/** Respostas em que um novo contato ainda está previsto: dá para agendar e o cliente volta aos retornos. */
export const RESPOSTAS_COM_RETORNO: readonly RespostaCliente[] = ['Aguardando resposta', CONTATO_DEPOIS];

/** Situações em que o cliente ainda não deu um retorno de verdade (inclui e-mail que voltou). */
const SEM_RETORNO: readonly RespostaCliente[] = ['Aguardando resposta', 'Não recebe e-mail'];

export const clienteRespondeu = (response?: RespostaCliente): boolean =>
    Boolean(response && !SEM_RETORNO.includes(response));

export const RESULTADOS_LIGACAO = ['Atendeu', 'Não atendeu', 'Caixa postal', 'Número errado'] as const;

export type ResultadoLigacao = (typeof RESULTADOS_LIGACAO)[number];

export type TipoEvento =
    | 'cadastro'
    | 'importacao'
    | 'whatsapp'
    | 'email'
    | 'sem-contato'
    | 'resposta'
    | 'edicao'
    | 'bloqueio'
    | 'ligacao';

/** Evento de resposta que veio do cliente (e-mail que voltou não conta). */
export const isRespostaDoCliente = ({ type, description }: Pick<EventoCliente, 'type' | 'description'>) =>
    type === 'resposta' && !description.includes('Não recebe e-mail');

export interface EventoCliente {
    id: string;
    date: string;
    type: TipoEvento;
    description: string;
    message?: string;
    messageCategory?: 'Primeiro contato' | 'Retorno' | 'Proposta por e-mail';
    proposalTemplateName?: string;
}

export const CANAIS_RETORNO = ['whatsapp', 'ligacao', 'email'] as const;
export type CanalRetorno = (typeof CANAIS_RETORNO)[number];

export interface Agendamento {
    /** Dia, no formato AAAA-MM-DD. */
    date: string;
    note?: string;
    time?: string;
    minutes?: number;
    channel?: CanalRetorno;
}

export interface Cliente {
    id: string;
    createdAt: string;
    updatedAt: string;
    name: string;
    phone?: string;
    hasWhatsApp: boolean;
    email?: string;
    channel: CanalContato;
    status: StatusContato;
    failureReason?: string;
    response?: RespostaCliente;
    specialist?: string;
    responsible?: string;
    notes?: string;
    tags?: string[];
    preferredChannel?: CanalContato;
    nextFollowUpAt?: string;
    followUpNote?: string;
    /** Horário do retorno (HH:MM), quando ela marcou um. */
    followUpTime?: string;
    /** Quanto tempo reservar para o retorno, em minutos. */
    followUpMinutes?: number;
    followUpChannel?: CanalRetorno;
    message: string;
    history: EventoCliente[];
}

export type TentativaContato = Pick<
    Cliente,
    'name' | 'phone' | 'hasWhatsApp' | 'email' | 'channel' | 'status' | 'failureReason' | 'message'
> & {
    messageCategory?: EventoCliente['messageCategory'];
    proposalTemplateName?: string;
};

export type FlowStep = 'name' | 'contact' | 'whatsapp' | 'no-whatsapp' | 'email';

export type ModoContato = 'phone' | 'email' | 'both';

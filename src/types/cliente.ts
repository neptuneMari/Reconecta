export type CanalContato = 'WhatsApp' | 'E-mail' | 'Nenhum';

export const STATUS_CONTATO = [
    'Pendente',
    'WhatsApp enviado',
    'E-mail enviado',
    'Sem contato',
    'Não deseja contato',
] as const;

export type StatusContato = (typeof STATUS_CONTATO)[number];

export const RESPOSTAS_CLIENTE = [
    'Aguardando resposta',
    'Interessado',
    'Encaminhado ao especialista',
    'Não interessado',
    'Não recebe e-mail',
] as const;

export type RespostaCliente = (typeof RESPOSTAS_CLIENTE)[number];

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

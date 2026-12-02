export type ContactChannel = 'WhatsApp' | 'E-mail' | 'Nenhum';

export const CONTACT_STATUSES = [
    'Pendente',
    'WhatsApp enviado',
    'E-mail enviado',
    'Sem contato',
    'Não deseja contato',
] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const CLIENT_RESPONSES = [
    'Aguardando resposta',
    'Interessado',
    'Encaminhado ao especialista',
    'Não interessado',
] as const;

export type ClientResponse = (typeof CLIENT_RESPONSES)[number];

export type ContactEventType =
    'cadastro' | 'importacao' | 'whatsapp' | 'email' | 'sem-contato' | 'resposta' | 'edicao' | 'bloqueio';

export interface ContactEvent {
    id: string;
    date: string;
    type: ContactEventType;
    description: string;
    message?: string;
    messageCategory?: 'Primeiro contato' | 'Retorno' | 'Proposta por e-mail';
    proposalTemplateName?: string;
}

export interface ContactRecord {
    id: string;
    createdAt: string;
    updatedAt: string;
    name: string;
    phone?: string;
    hasWhatsApp: boolean;
    email?: string;
    channel: ContactChannel;
    status: ContactStatus;
    failureReason?: string;
    response?: ClientResponse;
    specialist?: string;
    responsible?: string;
    notes?: string;
    tags?: string[];
    preferredChannel?: ContactChannel;
    nextFollowUpAt?: string;
    message: string;
    history: ContactEvent[];
}

export type ContactAttempt = Pick<
    ContactRecord,
    'name' | 'phone' | 'hasWhatsApp' | 'email' | 'channel' | 'status' | 'failureReason' | 'message'
> & {
    messageCategory?: ContactEvent['messageCategory'];
    proposalTemplateName?: string;
};

export type FlowStep = 'name' | 'contact' | 'whatsapp' | 'no-whatsapp' | 'email';

export type ContactMode = 'phone' | 'email' | 'both';

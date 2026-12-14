export type EmailProvider = 'gmail' | 'outlook' | 'app';

export type WhatsAppTarget = 'app' | 'web';

export interface DadosEmpresa {
    name: string;
    senderName: string;
    legalName: string;
    website: string;
    contactPhone: string;
}

export interface BlocosMensagem {
    greetings: string[];
    introductions: string[];
    offers: string[];
    callsToAction: string[];
    optOuts: string[];
    closings: string[];
}

export interface ModeloProposta {
    id: string;
    name: string;
    subject: string;
    body: string;
}

export interface ConfiguracoesAvisos {
    followUpEnabled: boolean;
    followUpDays: number;
    maxFollowUps: number;
    pendingEnabled: boolean;
    interestedEnabled: boolean;
    spreadsheetEnabled: boolean;
    dailyLimit: number;
    businessHoursEnabled: boolean;
}

export interface Configuracoes {
    company: DadosEmpresa;
    emailProvider: EmailProvider;
    whatsappTarget: WhatsAppTarget;
    messages: BlocosMensagem;
    followUpMessages: string[];
    /** E-mail mais curto, usado quando o cliente já recebeu a proposta e não respondeu. */
    followUpEmail: Pick<ModeloProposta, 'subject' | 'body'>;
    proposals: ModeloProposta[];
    activeProposalId: string;
    notifications: ConfiguracoesAvisos;
}

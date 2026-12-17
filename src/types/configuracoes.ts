export type EmailProvider = 'gmail' | 'outlook' | 'app';

export type WhatsAppTarget = 'app' | 'web';

export interface DadosEmpresa {
    name: string;
    senderName: string;
    legalName: string;
    website: string;
    contactPhone: string;
}

export interface PerfilUsuario {
    foto?: string;
    cargo: string;
    email: string;
    telefone: string;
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
    scheduledEnabled?: boolean;
    specialistReviewEnabled?: boolean;
    followUpDays: number;
    maxFollowUps: number;
    pendingEnabled: boolean;
    interestedEnabled: boolean;
    spreadsheetEnabled: boolean;
    dailyLimit: number;
    businessHoursEnabled: boolean;
    reminderMinutes: number;
    newContactsEnabled: boolean;
    responsesEnabled: boolean;
}

export interface Configuracoes {
    company: DadosEmpresa;
    emailProvider: EmailProvider;
    whatsappTarget: WhatsAppTarget;
    messages: BlocosMensagem;
    followUpMessages: string[];
    followUpEmail: Pick<ModeloProposta, 'subject' | 'body'>;
    proposals: ModeloProposta[];
    activeProposalId: string;
    notifications: ConfiguracoesAvisos;
    perfil: PerfilUsuario;
}

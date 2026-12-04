export type EmailProvider = 'gmail' | 'outlook' | 'app';

export type WhatsAppTarget = 'app' | 'web';

export interface CompanySettings {
    name: string;
    senderName: string;
    /** Razão social usada na assinatura do e-mail ({razaoSocial}). */
    legalName: string;
    website: string;
    contactPhone: string;
}

export interface MessageBlocks {
    greetings: string[];
    introductions: string[];
    offers: string[];
    callsToAction: string[];
    optOuts: string[];
    closings: string[];
}

export interface ProposalTemplate {
    id: string;
    name: string;
    subject: string;
    body: string;
}

export interface NotificationSettings {
    followUpEnabled: boolean;
    followUpDays: number;
    maxFollowUps: number;
    pendingEnabled: boolean;
    interestedEnabled: boolean;
    spreadsheetEnabled: boolean;
    dailyLimit: number;
    businessHoursEnabled: boolean;
}

export interface AppSettings {
    company: CompanySettings;
    emailProvider: EmailProvider;
    whatsappTarget: WhatsAppTarget;
    messages: MessageBlocks;
    followUpMessages: string[];
    proposals: ProposalTemplate[];
    activeProposalId: string;
    notifications: NotificationSettings;
}

import type { CompanySettings, EmailProvider, ProposalTemplate, WhatsAppTarget } from '../types/settings';
import { getFirstName } from './messages';
import { buildTemplateVars, renderTemplate } from './template';

const textParam = (message: string): string => (message ? `&text=${encodeURIComponent(message)}` : '');

export const buildWhatsAppLink = (phone: string, message: string): string =>
    `https://web.whatsapp.com/send?phone=${phone}${textParam(message)}`;

export const renderProposal = (proposal: ProposalTemplate, company: CompanySettings, fullName: string) => {
    const vars = buildTemplateVars(company, getFirstName(fullName));

    return {
        subject: renderTemplate(proposal.subject, vars),
        body: renderTemplate(proposal.body, vars),
    };
};

export const buildEmailComposeLink = (
    email: string,
    content: { subject: string; body: string },
    provider: EmailProvider,
): string => {
    const to = encodeURIComponent(email);
    const subject = encodeURIComponent(content.subject);
    const body = encodeURIComponent(content.body);

    const links: Record<EmailProvider, string> = {
        gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${body}`,
        outlook: `https://outlook.office.com/mail/deeplink/compose?to=${to}&subject=${subject}&body=${body}`,
        app: `mailto:${email}?subject=${subject}&body=${body}`,
    };

    return links[provider];
};

export const openEmailCompose = (
    email: string,
    content: { subject: string; body: string },
    provider: EmailProvider,
): void => {
    const url = buildEmailComposeLink(email, content, provider);

    if (provider === 'app') {
        window.location.href = url;
        return;
    }

    window.open(url, 'venngo-email');
};

export const buildWhatsAppAppLink = (phone: string, message: string): string =>
    `whatsapp://send?phone=${phone}${textParam(message)}`;

export const openWhatsApp = (phone: string, message: string, target: WhatsAppTarget = 'web'): void => {
    if (target === 'app') {
        window.location.href = buildWhatsAppAppLink(phone, message);
        return;
    }

    window.open(buildWhatsAppLink(phone, message), 'venngo-whatsapp');
};

export const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

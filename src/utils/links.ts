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
    const body = content.body ? `&body=${encodeURIComponent(content.body)}` : '';

    const links: Record<EmailProvider, string> = {
        gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}${body}`,
        outlook: `https://outlook.office.com/mail/deeplink/compose?to=${to}&subject=${subject}${body}`,
        app: `mailto:${to}?subject=${subject}${body}`,
    };

    return links[provider];
};

const escapeHtml = (text: string): string =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const buildEmailHtml = (body: string, highlight: string): string => {
    const escaped = escapeHtml(body);
    const word = escapeHtml(highlight.trim());
    const bolded = word ? escaped.replace(word, () => `<b>${word}</b>`) : escaped;
    return bolded.replace(/\n/g, '<br>');
};

export const canCopyFormattedText = (): boolean =>
    typeof ClipboardItem !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.clipboard?.write);

export const copyFormattedText = (html: string, text: string): Promise<void> =>
    navigator.clipboard.write([
        new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([text], { type: 'text/plain' }),
        }),
    ]);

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

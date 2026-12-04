import type { CompanySettings } from '../types/settings';
import { formatPhoneMask } from './phone';

export type TemplateVars = Record<string, string>;

const PLACEHOLDER = /\{(\w+)\}/g;

export const renderTemplate = (template: string, vars: TemplateVars): string =>
    template
        .split('\n')
        .flatMap((line) => {
            const rendered = line.replace(PLACEHOLDER, (match, key: string) => vars[key] ?? match);
            const hadPlaceholder = line.trim() !== '' && line.search(PLACEHOLDER) !== -1;
            return hadPlaceholder && rendered.trim() === '' ? [] : [rendered];
        })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

export const getPeriodGreeting = (date: Date = new Date()): string => {
    const hour = date.getHours();

    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
};

export const getContactPhoneLabel = ({ contactPhone }: CompanySettings): string =>
    contactPhone ? formatPhoneMask(contactPhone.slice(2)) : '';

export const getContactWhatsAppLink = ({ contactPhone }: CompanySettings): string =>
    contactPhone ? `https://wa.me/${contactPhone}` : '';

export const getPhoneLine = (company: CompanySettings): string => {
    const phone = getContactPhoneLabel(company);
    return phone ? `Telefone e WhatsApp: ${phone}` : '';
};

export const getSignature = (company: CompanySettings): string => {
    const { name, senderName } = company;
    const signature = senderName.trim() ? `${senderName.trim()} · ${name}` : `Equipe ${name}`;
    const phoneLine = getPhoneLine(company);

    return phoneLine ? `${signature}\n${phoneLine}` : signature;
};

export const getIntroduction = ({ name, senderName }: CompanySettings): string =>
    senderName.trim()
        ? `Meu nome é ${senderName.trim()} e faço parte da equipe da ${name}.`
        : `Escrevemos em nome da equipe da ${name}.`;

export const getContactSentence = (company: CompanySettings): string => {
    const phone = getContactPhoneLabel(company);
    if (!phone) return '';

    const who = company.senderName.trim() ? 'fale comigo' : 'fale conosco';
    return `Se preferir, ${who} diretamente pelo telefone ou WhatsApp ${phone}: ${getContactWhatsAppLink(company)}`;
};

export const buildTemplateVars = (
    company: CompanySettings,
    firstName: string,
    date: Date = new Date(),
): TemplateVars => ({
    nome: firstName,
    empresa: company.name,
    razaoSocial: company.legalName?.trim() || company.name,
    remetente: company.senderName.trim() || `Equipe ${company.name}`,
    apresentacao: getIntroduction(company),
    assinatura: getSignature(company),
    telefone: getContactPhoneLabel(company),
    linhaTelefone: getPhoneLine(company),
    contato: getContactSentence(company),
    site: company.website,
    saudacao: getPeriodGreeting(date),
});

export const TEMPLATE_PLACEHOLDERS = [
    { key: '{nome}', description: 'primeiro nome do cliente' },
    { key: '{empresa}', description: 'nome da empresa' },
    { key: '{razaoSocial}', description: 'razão social da empresa (ou o nome, se estiver vazia)' },
    { key: '{remetente}', description: 'quem envia' },
    { key: '{apresentacao}', description: '"Meu nome é… e faço parte da equipe…"' },
    { key: '{telefone}', description: 'telefone/WhatsApp de contato' },
    { key: '{linhaTelefone}', description: '"Telefone e WhatsApp: …" (some se não houver telefone)' },
    { key: '{contato}', description: 'frase com telefone e link do WhatsApp' },
    { key: '{assinatura}', description: 'assinatura completa (com telefone)' },
    { key: '{saudacao}', description: 'Bom dia, Boa tarde ou Boa noite' },
    { key: '{site}', description: 'site da empresa' },
];

import type { CompanySettings, MessageBlocks } from '../types/settings';
import { buildTemplateVars, renderTemplate } from './template';

const LOWERCASE_WORDS = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

export const formatPersonName = (fullName: string): string =>
    fullName
        .trim()
        .split(/\s+/)
        .map((word, index) => {
            const lower = word.toLowerCase();
            return index > 0 && LOWERCASE_WORDS.has(lower)
                ? lower
                : lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join(' ');

export const getFirstName = (fullName: string): string => {
    const [first = ''] = fullName.trim().split(/\s+/);
    return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
};

export const boldForWhatsApp = (text: string): string => (text.trim() ? `*${text.trim()}*` : '');

const buildWhatsAppVars = (company: CompanySettings, fullName: string) => ({
    ...buildTemplateVars(company, getFirstName(fullName)),
    empresa: boldForWhatsApp(company.name),
});

const pickRandom = (items: string[]): string =>
    items.length ? items[Math.floor(Math.random() * items.length)] : '';

const joinParts = (...parts: string[]): string => parts.filter(Boolean).join(' ');

const composeMessage = (blocks: MessageBlocks): string =>
    [
        joinParts(pickRandom(blocks.greetings), pickRandom(blocks.introductions)),
        [pickRandom(blocks.offers), pickRandom(blocks.optOuts)].filter(Boolean).join('\n'),
        joinParts(pickRandom(blocks.callsToAction), pickRandom(blocks.closings)),
    ]
        .filter(Boolean)
        .join('\n\n');

export const countCombinations = (blocks: MessageBlocks): number =>
    Object.values(blocks).reduce((total: number, items: string[]) => total * Math.max(items.length, 1), 1);

export const generateWhatsAppMessage = (
    fullName: string,
    blocks: MessageBlocks,
    company: CompanySettings,
    previous?: string,
): string => {
    const vars = buildWhatsAppVars(company, fullName);
    const render = () => renderTemplate(composeMessage(blocks), vars);
    let message = render();

    for (let attempt = 0; attempt < 8 && message === previous; attempt++) {
        message = render();
    }

    return message;
};

export const generateFollowUpMessage = (
    fullName: string,
    templates: string[],
    company: CompanySettings,
    previous?: string,
): string => {
    if (!templates.length) return '';

    const vars = buildWhatsAppVars(company, fullName);
    const render = () => renderTemplate(pickRandom(templates), vars);
    let message = render();

    for (let attempt = 0; attempt < 8 && message === previous; attempt++) {
        message = render();
    }

    return message;
};

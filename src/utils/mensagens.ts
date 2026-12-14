import type { DadosEmpresa, BlocosMensagem } from '../types/configuracoes';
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

const buildWhatsAppVars = (company: DadosEmpresa, fullName: string) => ({
    ...buildTemplateVars(company, getFirstName(fullName)),
    empresa: boldForWhatsApp(company.name),
});

const pickRandom = (items: string[]): string =>
    items.length ? items[Math.floor(Math.random() * items.length)] : '';

const joinParts = (...parts: string[]): string => parts.filter(Boolean).join(' ');

const composeMessage = (blocks: BlocosMensagem): string =>
    [
        joinParts(pickRandom(blocks.greetings), pickRandom(blocks.introductions)),
        pickRandom(blocks.offers),
        pickRandom(blocks.optOuts),
        joinParts(pickRandom(blocks.callsToAction), pickRandom(blocks.closings)),
    ]
        .filter(Boolean)
        .join('\n');

export const countCombinations = (blocks: BlocosMensagem): number =>
    Object.values(blocks).reduce((total: number, items: string[]) => total * Math.max(items.length, 1), 1);

export const generateMensagemWhatsApp = (
    fullName: string,
    blocks: BlocosMensagem,
    company: DadosEmpresa,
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

export const generateMensagemRetorno = (
    fullName: string,
    templates: string[],
    company: DadosEmpresa,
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

/**
 * Limpa as mensagens de retorno digitadas, uma por campo. Linhas em branco dentro de uma
 * mensagem são mantidas (viram parágrafos no WhatsApp); campos vazios são descartados.
 */
export const limparRetornos = (mensagens: string[]): string[] =>
    mensagens
        .map((mensagem) =>
            mensagem
                .split('\n')
                .map((linha) => linha.trim())
                .join('\n')
                .replace(/\n{3,}/g, '\n\n')
                .trim(),
        )
        .filter(Boolean);

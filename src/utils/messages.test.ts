import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../config';
import {
    countCombinations,
    formatPersonName,
    generateFollowUpMessage,
    generateWhatsAppMessage,
    getFirstName,
} from './messages';
import { renderProposal } from './links';

const { messages } = DEFAULT_SETTINGS;
const company = { ...DEFAULT_SETTINGS.company, senderName: 'Pamela' };
const generate = (name: string, previous?: string) =>
    generateWhatsAppMessage(name, messages, company, previous);

describe('formatPersonName', () => {
    it('padroniza maiúsculas e mantém preposições minúsculas', () => {
        expect(formatPersonName('  MARIA   DA silva ')).toBe('Maria da Silva');
        expect(formatPersonName('joão dos santos e souza')).toBe('João dos Santos e Souza');
    });
});

describe('getFirstName', () => {
    it('devolve só o primeiro nome', () => {
        expect(getFirstName('maria silva')).toBe('Maria');
    });
});

describe('generateWhatsAppMessage', () => {
    it('personaliza com o primeiro nome e sem marcadores sobrando', () => {
        const message = generate('Ana Lima');
        expect(message).toContain('Ana');
        expect(message).not.toMatch(/\{\w+\}/);
    });

    it('nunca repete a mensagem anterior', () => {
        let previous: string | undefined;

        for (let i = 0; i < 100; i++) {
            const message = generate('Ana Lima', previous);
            expect(message).not.toBe(previous);
            previous = message;
        }
    });

    it('gera muitas variações diferentes', () => {
        const generated = new Set(Array.from({ length: 100 }, () => generate('Ana Lima')));
        expect(generated.size).toBeGreaterThan(50);
        expect(countCombinations(messages)).toBe(4 * 3 * 4 * 4 * 4);
    });

    it('sempre oferece a opção de não receber contatos (LGPD)', () => {
        for (let i = 0; i < 50; i++) {
            const message = generate('Ana');
            expect(messages.optOuts.some((optOut) => message.includes(optOut))).toBe(true);
        }
    });

    it('monta na ordem das mensagens da Pamela, com linhas em branco entre os blocos', () => {
        const [intro, middle, question, ...rest] = generate('ana lima').split('\n\n');
        const [offer, optOut] = middle.split('\n');

        expect(rest).toHaveLength(0);
        expect(intro).toMatch(/^(Olá|Oi), Ana.*👋🏻 .*Pamela/);
        expect(messages.offers).toContain(offer);
        expect(messages.optOuts).toContain(optOut);
        expect(question).toMatch(/🚗$/);
    });

    it('usa os textos personalizados nas configurações', () => {
        const custom = { ...messages, greetings: ['Oi, {nome}!'], introductions: ['Aqui é {remetente}.'] };
        const message = generateWhatsAppMessage('ana', custom, { ...company, senderName: 'Bia' });
        expect(message.startsWith('Oi, Ana! Aqui é Bia.')).toBe(true);
    });
});

describe('nome de quem envia', () => {
    it('as mensagens usam o nome salvo nas configurações', () => {
        const message = generateWhatsAppMessage('ana', messages, { ...company, senderName: 'Júlia' });
        expect(message).toContain('Júlia');
        expect(message).not.toContain('Pamela');
    });
});

describe('generateFollowUpMessage', () => {
    it('usa uma das mensagens de retorno, personalizada e com opção de sair', () => {
        const message = generateFollowUpMessage('ana lima', DEFAULT_SETTINGS.followUpMessages, company);

        expect(message).toContain('Ana');
        expect(message).not.toMatch(/\{\w+\}/);
        expect(message).toMatch(/não receber/);
    });

    it('todas as mensagens de retorno dizem como parar de receber (LGPD)', () => {
        DEFAULT_SETTINGS.followUpMessages.forEach((text) => expect(text).toMatch(/não receber/));
    });

    it('evita repetir a mensagem anterior', () => {
        const templates = ['Primeira, {nome}.', 'Segunda, {nome}.'];
        const previous = 'Primeira, Ana.';

        expect(generateFollowUpMessage('Ana', templates, company, previous)).toBe('Segunda, Ana.');
    });

    it('sem mensagens de retorno, devolve vazio', () => {
        expect(generateFollowUpMessage('Ana', [], company)).toBe('');
    });
});

describe('negrito no nome da empresa', () => {
    it('a mensagem do WhatsApp destaca a empresa em negrito', () => {
        expect(generate('ana')).toContain('*Venngo*');
    });

    it('a mensagem de retorno também destaca a empresa', () => {
        expect(generateFollowUpMessage('ana', DEFAULT_SETTINGS.followUpMessages, company)).toContain(
            '*Venngo*',
        );
    });

    it('o e-mail continua sem asteriscos, porque não tem como mostrar negrito', () => {
        const { subject, body } = renderProposal(DEFAULT_SETTINGS.proposals[0], company, 'ana');
        expect(`${subject}\n${body}`).not.toContain('*');
    });
});

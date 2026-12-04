import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import {
    countCombinations,
    formatPersonName,
    generateMensagemRetorno,
    generateMensagemWhatsApp,
    getFirstName,
    retornosParaTexto,
    textoParaRetornos,
} from './mensagens';
import { renderProposta } from './links';

const { messages } = CONFIGURACOES_PADRAO;
const company = { ...CONFIGURACOES_PADRAO.company, senderName: 'Pamela' };
const generate = (name: string, previous?: string) =>
    generateMensagemWhatsApp(name, messages, company, previous);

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

describe('generateMensagemWhatsApp', () => {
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

    it('monta na ordem das mensagens padrão, uma parte por linha e sem linha em branco', () => {
        const message = generate('ana lima');
        const [intro, offer, optOut, question, ...rest] = message.split('\n');

        expect(message).not.toContain('\n\n');
        expect(rest).toHaveLength(0);
        expect(intro).toMatch(/^(Olá|Oi), Ana.* .*Pamela/);
        expect(messages.offers).toContain(offer);
        expect(messages.optOuts).toContain(optOut);
        expect(messages.callsToAction).toContain(question);
    });

    it('usa os textos personalizados nas configurações', () => {
        const custom = { ...messages, greetings: ['Oi, {nome}!'], introductions: ['Aqui é {remetente}.'] };
        const message = generateMensagemWhatsApp('ana', custom, { ...company, senderName: 'Bia' });
        expect(message.startsWith('Oi, Ana! Aqui é Bia.')).toBe(true);
    });
});

describe('nome de quem envia', () => {
    it('as mensagens usam o nome salvo nas configurações', () => {
        const message = generateMensagemWhatsApp('ana', messages, { ...company, senderName: 'Júlia' });
        expect(message).toContain('Júlia');
        expect(message).not.toContain('Pamela');
    });
});

describe('generateMensagemRetorno', () => {
    it('usa uma das mensagens de retorno, personalizada e com opção de sair', () => {
        const message = generateMensagemRetorno('ana lima', CONFIGURACOES_PADRAO.followUpMessages, company);

        expect(message).toContain('Ana');
        expect(message).not.toMatch(/\{\w+\}/);
        expect(message).toMatch(/não receber/);
    });

    it('todas as mensagens de retorno dizem como parar de receber (LGPD)', () => {
        CONFIGURACOES_PADRAO.followUpMessages.forEach((text) => expect(text).toMatch(/não receber/));
    });

    it('evita repetir a mensagem anterior', () => {
        const templates = ['Primeira, {nome}.', 'Segunda, {nome}.'];
        const previous = 'Primeira, Ana.';

        expect(generateMensagemRetorno('Ana', templates, company, previous)).toBe('Segunda, Ana.');
    });

    it('sem mensagens de retorno, devolve vazio', () => {
        expect(generateMensagemRetorno('Ana', [], company)).toBe('');
    });
});

describe('negrito no nome da empresa', () => {
    it('a mensagem do WhatsApp destaca a empresa em negrito', () => {
        expect(generate('ana')).toContain('*Minha Empresa*');
    });

    it('a mensagem de retorno também destaca a empresa', () => {
        expect(generateMensagemRetorno('ana', CONFIGURACOES_PADRAO.followUpMessages, company)).toContain(
            '*Minha Empresa*',
        );
    });

    it('o e-mail continua sem asteriscos, porque não tem como mostrar negrito', () => {
        const { subject, body } = renderProposta(CONFIGURACOES_PADRAO.proposals[0], company, 'ana');
        expect(`${subject}\n${body}`).not.toContain('*');
    });
});

describe('campo das mensagens de retorno', () => {
    it('separa as mensagens pela linha em branco e mantém as linhas de cada uma', () => {
        const texto = 'Oi, {nome}!\nTudo bem?\n\n  \nOlá de novo!\nSe preferir, me avise.  \n';
        expect(textoParaRetornos(texto)).toEqual([
            'Oi, {nome}!\nTudo bem?',
            'Olá de novo!\nSe preferir, me avise.',
        ]);
    });

    it('ida e volta não muda nada, e mensagens antigas com linha em branco não se partem', () => {
        const antigas = ['Oi!\n\nPassando para saber.\n\nSe preferir, me avise.', 'Olá!\nTudo certo?'];
        const lidas = textoParaRetornos(retornosParaTexto(antigas));

        expect(lidas).toEqual(['Oi!\nPassando para saber.\nSe preferir, me avise.', 'Olá!\nTudo certo?']);
        expect(textoParaRetornos(retornosParaTexto(lidas))).toEqual(lidas);
    });
});

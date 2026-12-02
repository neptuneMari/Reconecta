import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../config';
import { buildEmailComposeLink, buildWhatsAppLink, isValidEmail, renderProposal } from './links';

describe('buildWhatsAppLink', () => {
    it('sem mensagem, abre só a conversa (para conferir o número)', () => {
        expect(buildWhatsAppLink('5511987654321', '')).toBe(
            'https://web.whatsapp.com/send?phone=5511987654321',
        );
    });

    it('codifica a mensagem na URL', () => {
        const url = buildWhatsAppLink('5511987654321', 'Olá, Ana!');
        expect(url).toBe('https://web.whatsapp.com/send?phone=5511987654321&text=Ol%C3%A1%2C%20Ana!');
    });
});

describe('renderProposal', () => {
    it('troca os marcadores do modelo de proposta', () => {
        const { subject, body } = renderProposal(
            DEFAULT_SETTINGS.proposals[0],
            DEFAULT_SETTINGS.company,
            'ana lima',
        );

        expect(subject).toContain('Venngo');
        expect(body).toContain('Olá, Ana! Tudo bem?');
        expect(body).toContain('falo em nome da Venngo');
        expect(body).not.toMatch(/\{\w+\}/);
    });
});

describe('buildEmailComposeLink', () => {
    const content = { subject: 'Assunto', body: 'Olá, Ana' };

    it.each([
        ['gmail', 'https://mail.google.com/'],
        ['outlook', 'https://outlook.office.com/'],
        ['app', 'mailto:'],
    ] as const)('monta o link do provedor %s', (provider, prefix) => {
        const url = buildEmailComposeLink('ana@email.com', content, provider);
        expect(url.startsWith(prefix)).toBe(true);
        expect(decodeURIComponent(url)).toContain('Olá, Ana');
    });
});

describe('isValidEmail', () => {
    it('aceita e-mails válidos e rejeita inválidos', () => {
        expect(isValidEmail('ana@email.com')).toBe(true);
        expect(isValidEmail(' ana@email.com.br ')).toBe(true);
        expect(isValidEmail('ana@email')).toBe(false);
        expect(isValidEmail('ana email.com')).toBe(false);
    });
});

describe('renderProposal com nome e telefone', () => {
    const company = {
        ...DEFAULT_SETTINGS.company,
        senderName: 'Bia Montanari',
        contactPhone: '5511987654321',
    };

    const proposal = {
        ...DEFAULT_SETTINGS.proposals[0],
        body: 'Olá, {nome},\n\n{apresentacao}\n\n{contato}\n\nAtenciosamente,\n{assinatura}\n{site}',
    };

    it('mostra quem envia, o telefone e o link do WhatsApp', () => {
        const { body } = renderProposal(proposal, company, 'carla dias');

        expect(body).toContain('Meu nome é Bia Montanari e faço parte da equipe da Venngo.');
        expect(body).toContain('https://wa.me/5511987654321');
        expect(body).toContain(
            'Bia Montanari · Venngo\nTelefone e WhatsApp: (11) 98765-4321\nwww.venngo.com.br',
        );
        expect(body).not.toMatch(/\{\w+\}/);
    });

    it('sem telefone, não deixa linhas em branco sobrando', () => {
        const { body } = renderProposal(proposal, DEFAULT_SETTINGS.company, 'carla');

        expect(body).not.toContain('WhatsApp');
        expect(body).not.toMatch(/\n{3,}/);
    });
});

describe('assinatura do e-mail padrão', () => {
    const [proposal] = DEFAULT_SETTINGS.proposals;

    it('termina com o telefone das configurações', () => {
        const { body } = renderProposal(
            proposal,
            { ...DEFAULT_SETTINGS.company, contactPhone: '5511987654321' },
            'ana',
        );
        expect(body.endsWith('Venngo Gestão e Consultoria Ltda.\nTelefone e WhatsApp: (11) 98765-4321')).toBe(
            true,
        );
    });

    it('sem telefone nas configurações, a linha some (sem "Telefone e WhatsApp:" vazio)', () => {
        const { body } = renderProposal(proposal, { ...DEFAULT_SETTINGS.company, contactPhone: '' }, 'ana');
        expect(body.endsWith('Venngo Gestão e Consultoria Ltda.')).toBe(true);
        expect(body).not.toContain('Telefone e WhatsApp');
    });
});

import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import {
    buildEmailComposeLink,
    buildEmailHtml,
    buildWhatsAppLink,
    isValidEmail,
    renderProposta,
} from './links';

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

describe('renderProposta', () => {
    it('troca os marcadores do modelo de proposta', () => {
        const { subject, body } = renderProposta(
            CONFIGURACOES_PADRAO.proposals[0],
            { ...CONFIGURACOES_PADRAO.company, senderName: 'Pamela' },
            'ana lima',
        );

        expect(subject).toContain('Minha Empresa');
        expect(body).toContain('Olá, Ana! Tudo bem?');
        expect(body).toContain('Meu nome é Pamela e falo em nome da Minha Empresa.');
        expect(body).not.toContain('\n\n\n');
        expect(body.split('\n\n')).toHaveLength(4);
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

describe('renderProposta com nome e telefone', () => {
    const company = {
        ...CONFIGURACOES_PADRAO.company,
        senderName: 'Bia Montanari',
        contactPhone: '5511987654321',
        website: 'www.minhaempresa.com.br',
    };

    const proposal = {
        ...CONFIGURACOES_PADRAO.proposals[0],
        body: 'Olá, {nome},\n\n{apresentacao}\n\n{contato}\n\nAtenciosamente,\n{assinatura}\n{site}',
    };

    it('mostra quem envia, o telefone e o link do WhatsApp', () => {
        const { body } = renderProposta(proposal, company, 'carla dias');

        expect(body).toContain('Meu nome é Bia Montanari e faço parte da equipe da Minha Empresa.');
        expect(body).toContain('https://wa.me/5511987654321');
        expect(body).toContain(
            'Bia Montanari · Minha Empresa\nTelefone e WhatsApp: (11) 98765-4321\nwww.minhaempresa.com.br',
        );
        expect(body).not.toMatch(/\{\w+\}/);
    });

    it('sem telefone, não deixa linhas em branco sobrando', () => {
        const { body } = renderProposta(proposal, CONFIGURACOES_PADRAO.company, 'carla');

        expect(body).not.toContain('WhatsApp');
        expect(body).not.toMatch(/\n{3,}/);
    });
});

describe('assinatura do e-mail padrão', () => {
    const [proposal] = CONFIGURACOES_PADRAO.proposals;

    it('termina com o telefone das configurações', () => {
        const { body } = renderProposta(
            proposal,
            { ...CONFIGURACOES_PADRAO.company, contactPhone: '5511987654321' },
            'ana',
        );
        expect(body.endsWith('Relacionamento | Minha Empresa\nTelefone e WhatsApp: (11) 98765-4321')).toBe(
            true,
        );
    });

    it('sem telefone nas configurações, a linha some (sem "Telefone e WhatsApp:" vazio)', () => {
        const { body } = renderProposta(
            proposal,
            { ...CONFIGURACOES_PADRAO.company, contactPhone: '' },
            'ana',
        );
        expect(body.endsWith('Relacionamento | Minha Empresa')).toBe(true);
        expect(body).not.toContain('Telefone e WhatsApp');
    });
});

describe('e-mail com "Minha Empresa" em negrito', () => {
    it('deixa em negrito só a primeira vez que o nome aparece, no começo', () => {
        const html = buildEmailHtml(
            'falo em nome da Minha Empresa.\n\nAtendimento | Minha Empresa Gestão',
            'Minha Empresa',
        );
        expect(html).toBe('falo em nome da <b>Minha Empresa</b>.<br><br>Atendimento | Minha Empresa Gestão');
    });

    it('não deixa o texto virar código (protege < > & e aspas)', () => {
        expect(buildEmailHtml('Ana <ana@email.com> & "Minha Empresa"', 'Minha Empresa')).toBe(
            'Ana &lt;ana@email.com&gt; &amp; &quot;<b>Minha Empresa</b>&quot;',
        );
    });

    it('sem corpo, o link abre só com destinatário e assunto', () => {
        const url = buildEmailComposeLink('ana@email.com', { subject: 'Assunto', body: '' }, 'gmail');
        expect(url).not.toContain('body=');
        expect(url).toContain('su=Assunto');
    });
});

describe('link do app de e-mail (mailto)', () => {
    it('codifica o endereço, como nos links do Gmail e do Outlook', () => {
        const url = buildEmailComposeLink('ana+teste@email.com', { subject: 'Oi', body: '' }, 'app');
        expect(url.startsWith('mailto:ana%2Bteste%40email.com?')).toBe(true);
    });
});

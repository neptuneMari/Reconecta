import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../config';
import type { AppSettings, MessageBlocks } from '../types/settings';
import {
    LEGACY_OFFERS,
    LEGACY_PROPOSAL_BODIES,
    WITHOUT_EMOJI_FOLLOW_UPS,
    WITHOUT_EMOJI_MESSAGES,
} from './legacySettings';
import { migrateSettings } from './settings';

// Texto padrão do e-mail até dezembro de 2026 (antes da revisão do texto).
const PREVIOUS_DEFAULT_BODY =
    LEGACY_PROPOSAL_BODIES['retomar-assinatura'].find((body) =>
        body.includes('Verificamos que você já utilizou o serviço'),
    ) ?? '';

const OLD_BODY = `Olá, {nome},

Espero que esteja bem.

Escrevemos em nome da equipe da {empresa}. Como você já foi nosso cliente, gostaríamos de saber se tem interesse em retomar o plano de carro por assinatura.

Atualizamos nossas condições e podemos preparar uma proposta personalizada, de acordo com as suas necessidades atuais.

Se fizer sentido para você, basta responder este e-mail para que possamos enviar os detalhes ou agendar uma conversa no horário de sua preferência.

Se não desejar receber novos contatos da {empresa}, responda com "SAIR" e não enviaremos novas mensagens.

Atenciosamente,
{assinatura}
{site}`;

const PREVIOUS_BODY = `Olá, {nome},

Espero que esteja bem.

{apresentacao} Como você já teve um carro por assinatura, gostaríamos de saber se tem interesse em voltar a ter um, agora com a {empresa}.

Podemos preparar uma proposta personalizada, de acordo com as suas necessidades atuais.

Se fizer sentido para você, basta responder este e-mail para que possamos enviar os detalhes ou agendar uma conversa no horário de sua preferência.

{contato}

Se não desejar receber novos contatos da {empresa}, responda com "SAIR" e não enviaremos novas mensagens.

Atenciosamente,
{assinatura}
{site}`;

const PREVIOUS_MESSAGES: MessageBlocks = {
    greetings: [
        'Olá, {nome}, tudo bem?',
        '{saudacao}, {nome}. Tudo bem?',
        '{saudacao}, {nome}! Espero que esteja bem.',
        'Olá, {nome}! Espero que esteja tudo bem.',
    ],
    introductions: [
        'Aqui é da equipe comercial da {empresa}.',
        'Entramos em contato em nome da {empresa}.',
        'Falamos da equipe de atendimento da {empresa}.',
    ],
    offers: [
        'Como você já teve um carro por assinatura, gostaríamos de saber se tem interesse em voltar a ter um, agora com a {empresa}.',
        'Você já conhece as vantagens do carro por assinatura, e gostaríamos de apresentar as condições da {empresa} para você voltar a ter um.',
        'Gostaríamos de saber se, neste momento, faz sentido para você voltar a ter um carro por assinatura. A {empresa} tem condições que podem te interessar.',
        'Como você já usou carro por assinatura, queremos saber se teria interesse em conhecer o plano da {empresa}.',
    ],
    callsToAction: [
        'Se fizer sentido, preparamos uma proposta personalizada, sem compromisso.',
        'Se desejar, apresentamos os detalhes por aqui mesmo.',
        'Se preferir, podemos agendar um horário para conversar.',
        'Ficamos à disposição para esclarecer qualquer dúvida.',
    ],
    optOuts: [
        'Caso não deseje receber novos contatos, basta nos informar.',
        'Se preferir não receber mensagens da {empresa}, é só responder "SAIR".',
        'Se não quiser mais receber nossas mensagens, basta nos avisar.',
    ],
    closings: ['Agradecemos a atenção.', 'Agradecemos pelo seu tempo.', 'Agradecemos desde já.'],
};

const savedWith = (body: string): Partial<AppSettings> => ({
    company: { name: 'Venngo', senderName: 'Bia', website: 'www.venngo.com.br' } as AppSettings['company'],
    proposals: [{ ...DEFAULT_SETTINGS.proposals[0], body }],
});

describe('migrateSettings', () => {
    it('sem nada salvo, usa os padrões', () => {
        expect(migrateSettings(null)).toEqual(DEFAULT_SETTINGS);
    });

    it('troca o texto antigo não editado pelo novo', () => {
        const migrated = migrateSettings(savedWith(OLD_BODY));
        expect(migrated.proposals[0].body).toBe(DEFAULT_SETTINGS.proposals[0].body);
        expect(migrated.proposals[0].body).toContain('Aqui é {remetente}');
    });

    it('reconhece o texto antigo salvo com \r\n', () => {
        const migrated = migrateSettings(savedWith(OLD_BODY.replace(/\n/g, '\r\n')));
        expect(migrated.proposals[0].body).toBe(DEFAULT_SETTINGS.proposals[0].body);
    });

    it('mantém o texto que a pessoa personalizou', () => {
        const custom = `${OLD_BODY}\n\nPS: texto meu.`;
        expect(migrateSettings(savedWith(custom)).proposals[0].body).toBe(custom);
    });

    it('troca os textos que tratavam a pessoa como ex-cliente da empresa', () => {
        const oldProposal = {
            id: 'retomar-assinatura',
            name: 'Retomar assinatura',
            subject: 'Proposta para retomar seu plano de carro por assinatura | {empresa}',
            body: PREVIOUS_BODY.replace(
                'Como você já teve um carro por assinatura, gostaríamos de saber se tem interesse em voltar a ter um, agora com a {empresa}.\n\nPodemos preparar',
                'Como você já foi nosso cliente, gostaríamos de saber se tem interesse em retomar o plano de carro por assinatura.\n\nAtualizamos nossas condições e podemos preparar',
            ),
        };
        const migrated = migrateSettings({
            proposals: [oldProposal],
            messages: {
                ...PREVIOUS_MESSAGES,
                offers: [
                    'Como você já foi nosso cliente, gostaríamos de saber se tem interesse em retomar o plano de carro por assinatura.',
                    'Atualizamos as condições do plano de carro por assinatura e gostaríamos de saber se você tem interesse em voltar a ser nosso cliente.',
                    'Você já utilizou nossos serviços e, por isso, gostaríamos de apresentar as condições atuais do plano de carro por assinatura.',
                    'Gostaríamos de saber se, neste momento, faz sentido para você retomar o plano de carro por assinatura.',
                ],
            },
        });

        expect(oldProposal.body).toContain('já foi nosso cliente');
        expect(migrated.proposals[0]).toEqual(DEFAULT_SETTINGS.proposals[0]);
        expect(migrated.messages).toEqual(DEFAULT_SETTINGS.messages);
        expect(JSON.stringify(migrated)).not.toMatch(/nosso cliente|nossos serviços/);
    });

    it('troca os blocos de WhatsApp antigos, sem edição, pelos da Pamela', () => {
        const migrated = migrateSettings({ messages: PREVIOUS_MESSAGES });
        expect(migrated.messages).toEqual(DEFAULT_SETTINGS.messages);
    });

    it('troca o e-mail padrão anterior pelo da Pamela', () => {
        const migrated = migrateSettings(savedWith(PREVIOUS_BODY));
        expect(migrated.proposals[0].body).toBe(DEFAULT_SETTINGS.proposals[0].body);
    });

    it('troca o e-mail padrão de antes de dezembro de 2026 pelo texto novo', () => {
        const migrated = migrateSettings(savedWith(PREVIOUS_DEFAULT_BODY));
        expect(migrated.proposals[0].body).toBe(DEFAULT_SETTINGS.proposals[0].body);
        expect(migrated.proposals[0].body).toContain('pensamos em você');
    });

    it('mantém os blocos de WhatsApp se algum foi editado', () => {
        const edited = { ...PREVIOUS_MESSAGES, closings: ['Abraço!'] };
        expect(migrateSettings({ messages: edited }).messages).toEqual(edited);
    });

    it('mantém frases de oferta que a pessoa editou', () => {
        const offers = ['Minha frase personalizada.'];
        const migrated = migrateSettings({ messages: { ...DEFAULT_SETTINGS.messages, offers } });
        expect(migrated.messages.offers).toEqual(offers);
    });

    const oldMessages = (map: (text: string) => string) =>
        Object.fromEntries(
            Object.entries(WITHOUT_EMOJI_MESSAGES).map(([key, items]) => [key, items.map(map)]),
        ) as unknown as MessageBlocks;
    const cotacao = (text: string) => text.replaceAll('montar uma proposta', 'montar uma cotação');

    it('troca os textos salvos sem emoji pelos novos, com emoji e espaçamento', () => {
        const migrated = migrateSettings({
            messages: WITHOUT_EMOJI_MESSAGES,
            followUpMessages: WITHOUT_EMOJI_FOLLOW_UPS,
        });

        expect(migrated.messages).toEqual(DEFAULT_SETTINGS.messages);
        expect(migrated.followUpMessages).toEqual(DEFAULT_SETTINGS.followUpMessages);
        expect(JSON.stringify(migrated.messages)).toContain('🚗');
    });

    it('troca "cotação" por "proposta" nos textos salvos sem edição', () => {
        const migrated = migrateSettings({
            messages: oldMessages(cotacao),
            followUpMessages: WITHOUT_EMOJI_FOLLOW_UPS.map(cotacao),
        });

        expect(JSON.stringify(oldMessages(cotacao))).toContain('cotação');
        expect(migrated.messages).toEqual(DEFAULT_SETTINGS.messages);
        expect(migrated.followUpMessages).toEqual(DEFAULT_SETTINGS.followUpMessages);
        expect(JSON.stringify(migrated)).not.toContain('cotação');
    });

    it('troca a versão com "Pamela" escrito no texto pela que usa {remetente}', () => {
        const fixed = (text: string) => text.replaceAll('{remetente}', 'Pamela');

        const bodyBeforePhoneLine = PREVIOUS_DEFAULT_BODY.replace('\n{linhaTelefone}', '');

        const migrated = migrateSettings({
            messages: oldMessages((text) => fixed(cotacao(text))),
            proposals: [{ ...DEFAULT_SETTINGS.proposals[0], body: fixed(bodyBeforePhoneLine) }],
        });

        expect(migrated.messages).toEqual(DEFAULT_SETTINGS.messages);
        expect(migrated.proposals[0].body).toBe(DEFAULT_SETTINGS.proposals[0].body);
    });

    it('sem nome de quem envia salvo, deixa vazio para o site perguntar no primeiro acesso', () => {
        const migrated = migrateSettings({ company: { ...DEFAULT_SETTINGS.company, senderName: ' ' } });
        expect(migrated.company.senderName).toBe('');
    });

    it('troca as mensagens de retorno antigas e mantém as editadas', () => {
        const old = [
            'Olá, {nome}! Passando para saber se você viu nossa mensagem sobre o plano de carro por assinatura da {empresa}. Se tiver interesse, preparamos uma proposta sem compromisso. Se preferir não receber mais contatos, é só responder "SAIR".',
            '{saudacao}, {nome}. Tudo bem? Retomando nosso contato: ainda faz sentido conversarmos sobre o plano de carro por assinatura? Caso não deseje novos contatos, basta nos avisar.',
            'Oi, {nome}, tudo certo? Só para não deixar nossa conversa sem retorno: se quiser, envio as condições atuais do plano de carro por assinatura. Se não quiser mais receber mensagens da {empresa}, é só responder "SAIR".',
        ];
        expect(migrateSettings({ followUpMessages: old }).followUpMessages).toEqual(
            DEFAULT_SETTINGS.followUpMessages,
        );
        expect(migrateSettings({ followUpMessages: ['Minha'] }).followUpMessages).toEqual(['Minha']);
    });

    it('preenche campos novos (telefone) e mantém os salvos', () => {
        const { company } = migrateSettings(savedWith(OLD_BODY));
        expect(company.senderName).toBe('Bia');
        expect(company.contactPhone).toBe('');
    });
});

describe('textos revisados (assinatura do e-mail e "te" no WhatsApp)', () => {
    const [proposal] = DEFAULT_SETTINGS.proposals;
    const previousBody = PREVIOUS_DEFAULT_BODY.replace('\n{linhaTelefone}', '');
    const previousOffers =
        LEGACY_OFFERS.find((offers) => offers.join(' ').includes('para lhe oferecer!')) ?? [];

    it('quem tinha o e-mail padrão anterior recebe a assinatura nova', () => {
        const migrated = migrateSettings({ proposals: [{ ...proposal, body: previousBody }] });
        expect(migrated.proposals[0].body).toBe(proposal.body);
    });

    it('quem tinha as ofertas padrão anteriores recebe a versão com "te"', () => {
        const migrated = migrateSettings({
            messages: { ...DEFAULT_SETTINGS.messages, offers: previousOffers },
        });
        expect(migrated.messages.offers).toEqual(DEFAULT_SETTINGS.messages.offers);
    });

    it('um e-mail editado pela pessoa não é trocado', () => {
        const custom = `${previousBody}\nObrigada!`;
        const migrated = migrateSettings({ proposals: [{ ...proposal, body: custom }] });
        expect(migrated.proposals[0].body).toBe(custom);
    });

    it('as ofertas do WhatsApp não usam mais "lhe"', () => {
        expect(DEFAULT_SETTINGS.messages.offers.join(' ')).not.toMatch(/\blhe\b/);
    });
});

describe('revisão de dezembro de 2026 (WhatsApp e razão social)', () => {
    const [proposal] = DEFAULT_SETTINGS.proposals;

    it('troca as ofertas "Verificamos que você já utilizou…" não editadas pelas novas', () => {
        const old = LEGACY_OFFERS.at(-1) ?? [];
        expect(old.join(' ')).toContain('Verificamos que você já utilizou');

        const migrated = migrateSettings({ messages: { ...DEFAULT_SETTINGS.messages, offers: old } });
        expect(migrated.messages.offers).toEqual(DEFAULT_SETTINGS.messages.offers);
        expect(migrated.messages.offers.join(' ')).not.toContain('Verificamos');
    });

    it('troca o e-mail com a razão social escrita direto pelo que usa {razaoSocial}', () => {
        const withFixedLegalName = proposal.body.replace(
            '{razaoSocial}',
            'Venngo Gestão e Consultoria Ltda.',
        );
        const migrated = migrateSettings({ proposals: [{ ...proposal, body: withFixedLegalName }] });
        expect(migrated.proposals[0].body).toBe(proposal.body);
    });

    it('quem já tinha configurações salvas recebe a razão social padrão', () => {
        const { company } = migrateSettings(savedWith(OLD_BODY));
        expect(company.legalName).toBe('Venngo Gestão e Consultoria Ltda.');
    });
});

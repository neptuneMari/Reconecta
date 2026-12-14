// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOTIVOS_FALHA } from '../../config';
import { ConfiguracoesProvider } from '../../context/ConfiguracoesContext';
import type { FlowPrefill } from '../../hooks/useFluxoContato';
import { theme } from '../../styles/theme';
import { makeCliente } from '../../test/factories';
import type { TentativaContato, Cliente } from '../../types/cliente';
import { openEmailCompose, openWhatsApp } from '../../utils/links';
import { FluxoContato } from './FluxoContato';

vi.mock('../../utils/links', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../utils/links')>()),
    openWhatsApp: vi.fn(),
    openEmailCompose: vi.fn(),
}));

const open = vi.mocked(openWhatsApp);
const openEmail = vi.mocked(openEmailCompose);
const PHONE = '5511987654321';

type OnAttempt = (attempt: TentativaContato, previous?: Cliente) => void;

interface FlowOptions {
    prefill?: FlowPrefill | null;
    findByPhone?: (phone: string) => Cliente | undefined;
    findByEmail?: (email: string) => Cliente | undefined;
    isEmailOptedOut?: (email: string) => boolean;
}

const mountFlow = ({
    prefill = { name: 'Ana Lima' },
    findByPhone = () => undefined,
    findByEmail,
    isEmailOptedOut,
}: FlowOptions = {}) => {
    const onAttempt = vi.fn<OnAttempt>();
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(
                ConfiguracoesProvider,
                null,
                createElement(FluxoContato, {
                    prefill: prefill ?? undefined,
                    findByPhone,
                    findByEmail,
                    isOptedOut: () => false,
                    isEmailOptedOut,
                    onAttempt,
                }),
            ),
        ),
    );
    return onAttempt;
};

const type = (label: RegExp | string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
const choose = (option: RegExp) => fireEvent.click(screen.getByRole('radio', { name: option }));
const bubbleText = () => screen.getByLabelText('Mensagem que será enviada').textContent;
const button = (name: RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement;
const pressEnter = () => fireEvent.keyDown(window, { key: 'Enter' });
const currentStep = () => screen.getByRole('listitem', { current: 'step' }).textContent;

const startWhatsApp = (options?: FlowOptions) => {
    const onAttempt = mountFlow(options);
    type(/Telefone com DDD/, '11987654321');
    fireEvent.click(button(/Verificar no WhatsApp/));
    return onAttempt;
};

afterEach(() => {
    cleanup();
    open.mockClear();
    openEmail.mockClear();
    localStorage.clear();
});

describe('FluxoContato: etapa 1, identificação', () => {
    it('começa pelo nome e avança para a escolha do contato', () => {
        mountFlow({ prefill: null });
        expect(currentStep()).toContain('Identificação');

        type('Nome completo', 'bruna costa');
        fireEvent.click(button(/Continuar/));

        expect(currentStep()).toContain('Contato');
        expect(screen.getByText('Bruna Costa')).toBeTruthy();
    });

    it('não avança sem nome', () => {
        mountFlow({ prefill: null });
        fireEvent.click(button(/Continuar/));

        expect(screen.getByText('Digite o nome do cliente.')).toBeTruthy();
        expect(currentStep()).toContain('Identificação');
    });
});

describe('FluxoContato: etapa 2, escolha do contato', () => {
    it('mostra só os campos da opção escolhida', () => {
        mountFlow();

        choose(/Só telefone/);
        expect(screen.queryByLabelText(/Telefone com DDD/)).toBeTruthy();
        expect(screen.queryByLabelText('E-mail')).toBeNull();

        choose(/Só e-mail/);
        expect(screen.queryByLabelText(/Telefone com DDD/)).toBeNull();
        expect(screen.queryByLabelText('E-mail')).toBeTruthy();

        choose(/Telefone e e-mail/);
        expect(screen.queryByLabelText(/Telefone com DDD/)).toBeTruthy();
        expect(screen.queryByLabelText('E-mail')).toBeTruthy();
    });

    it('cobra os campos da opção escolhida', () => {
        mountFlow();
        choose(/Telefone e e-mail/);
        fireEvent.click(button(/Verificar no WhatsApp/));

        expect(screen.getByText('Digite o telefone com DDD.')).toBeTruthy();
        expect(screen.getByText('Digite o e-mail do cliente.')).toBeTruthy();
        expect(open).not.toHaveBeenCalled();
    });

    it('bloqueia o e-mail de quem pediu para não ser contatado (LGPD)', () => {
        const onAttempt = mountFlow({ isEmailOptedOut: (email) => email === 'ana@email.com' });
        choose(/Só e-mail/);
        type('E-mail', 'ana@email.com');
        fireEvent.click(button(/Continuar para o e-mail/));

        expect(screen.getByRole('alert').textContent).toContain('pediu para não ser contatado');
        expect(onAttempt).not.toHaveBeenCalled();
    });
});

describe('FluxoContato: etapa 3, WhatsApp', () => {
    it('"Verificar no WhatsApp" abre a conversa sem texto', () => {
        startWhatsApp();

        expect(open).toHaveBeenCalledTimes(1);
        expect(open).toHaveBeenCalledWith(PHONE, '', expect.anything());
        expect(button(/Mensagem enviada/).disabled).toBe(true);
        expect(currentStep()).toContain('Envio');
    });

    it('gerar outras versões só troca o texto na tela', () => {
        startWhatsApp();
        const first = bubbleText();

        // Uma vez só: duas trocas seguidas podem sortear de volta o primeiro texto.
        fireEvent.click(button(/Gerar outra versão/));

        expect(bubbleText()).not.toBe(first);
        expect(open).toHaveBeenCalledTimes(1);
    });

    it('a versão escolhida vai para o WhatsApp e é ela que fica registrada', () => {
        const onAttempt = startWhatsApp();
        fireEvent.click(button(/Gerar outra versão/));
        const chosen = bubbleText();

        fireEvent.click(button(/Usar este texto no WhatsApp/));
        expect(open).toHaveBeenLastCalledWith(PHONE, chosen, expect.anything());

        fireEvent.click(button(/Mensagem enviada/));
        expect(onAttempt).toHaveBeenCalledWith(expect.objectContaining({ message: chosen }), undefined);
    });

    it('Enter primeiro usa o texto e, no segundo toque, registra o envio', () => {
        const onAttempt = startWhatsApp();
        const text = bubbleText();

        pressEnter();
        expect(open).toHaveBeenLastCalledWith(PHONE, text, expect.anything());
        expect(onAttempt).not.toHaveBeenCalled();

        pressEnter();
        expect(onAttempt).toHaveBeenCalledWith(expect.objectContaining({ message: text }), undefined);
    });

    it('depois de registrar, volta para a etapa 1 com tudo limpo', () => {
        startWhatsApp();
        pressEnter();
        pressEnter();

        expect(currentStep()).toContain('Identificação');
        expect((screen.getByLabelText('Nome completo') as HTMLInputElement).value).toBe('');
    });

    it('manda junto a versão anterior do cliente, para o "Desfazer"', () => {
        const existing = makeCliente({ phone: PHONE, status: 'Pendente' });
        const onAttempt = startWhatsApp({ findByPhone: (phone) => (phone === PHONE ? existing : undefined) });
        pressEnter();
        pressEnter();

        expect(onAttempt.mock.calls[0][1]).toBe(existing);
    });
});

describe('FluxoContato: cliente que já recebeu mensagem pelo WhatsApp', () => {
    const contatado = makeCliente({
        phone: PHONE,
        status: 'WhatsApp enviado',
        hasWhatsApp: true,
        history: [{ id: 'e1', date: '2026-12-01T10:00:00.000Z', type: 'whatsapp', description: 'Proposta' }],
    });
    const findByPhone = (phone: string) => (phone === PHONE ? contatado : undefined);

    it('fala em novo contato, não em cadastro', () => {
        mountFlow({ prefill: { name: 'Ana Lima', phone: PHONE }, findByPhone });

        expect(screen.getByRole('heading', { name: 'Novo contato com Ana Lima' })).toBeTruthy();
        expect(screen.getByText('Por onde você quer falar com o cliente?')).toBeTruthy();
    });

    it('não abre a conversa vazia para conferir o número de novo', () => {
        mountFlow({ prefill: { name: 'Ana Lima', phone: PHONE }, findByPhone });
        fireEvent.click(button(/Continuar no WhatsApp/));

        expect(open).not.toHaveBeenCalled();
        expect(screen.queryByText('Tem WhatsApp?')).toBeNull();
        expect(screen.getByText('Mensagem no WhatsApp')).toBeTruthy();

        pressEnter();
        expect(open).toHaveBeenCalledTimes(1);
        expect(open).toHaveBeenCalledWith(PHONE, bubbleText(), expect.anything());
    });

    it('por e-mail: usa o e-mail de retorno e não apaga o WhatsApp confirmado', () => {
        const comEmail = { ...contatado, email: 'ana@email.com' };
        const onAttempt = mountFlow({
            prefill: { name: 'Ana Lima', phone: PHONE, email: 'ana@email.com', preferredChannel: 'E-mail' },
            findByPhone: (phone) => (phone === PHONE ? comEmail : undefined),
            findByEmail: (email) => (email === 'ana@email.com' ? comEmail : undefined),
        });
        fireEvent.click(button(/Continuar para o e-mail/));

        expect(screen.getByLabelText('Prévia do e-mail').textContent).toContain(
            'Conseguiu ver nossa proposta?',
        );

        fireEvent.click(button(/Abrir e-mail com a proposta/));
        fireEvent.click(button(/E-mail enviado/));

        expect(onAttempt).toHaveBeenCalledWith(
            expect.objectContaining({ hasWhatsApp: true, proposalTemplateName: 'E-mail de retorno' }),
            comEmail,
        );
    });
});

describe('FluxoContato: número sem WhatsApp', () => {
    it('só telefone: pergunta se quer cadastrar um e-mail', () => {
        startWhatsApp();
        fireEvent.click(button(/Não tem WhatsApp/));

        expect(screen.getByText('Este número não possui WhatsApp')).toBeTruthy();
        expect(screen.getByText(/Deseja cadastrar um e-mail para Ana Lima\?/)).toBeTruthy();

        fireEvent.click(button(/Sim, cadastrar e-mail/));
        expect(screen.getByLabelText('E-mail do cliente')).toBeTruthy();
    });

    it('só telefone: "Não" registra sem contato, com o motivo certo', () => {
        const onAttempt = startWhatsApp();
        fireEvent.click(button(/Não tem WhatsApp/));
        fireEvent.click(button(/Não, registrar sem contato/));

        expect(onAttempt.mock.calls[0][0]).toMatchObject({
            phone: PHONE,
            status: 'Sem contato',
            failureReason: MOTIVOS_FALHA[0],
        });
    });

    it('telefone e e-mail: oferece enviar para o e-mail já informado', () => {
        mountFlow();
        choose(/Telefone e e-mail/);
        type(/Telefone com DDD/, '11987654321');
        type('E-mail', 'ana@email.com');
        fireEvent.click(button(/Verificar no WhatsApp/));
        fireEvent.click(button(/Não tem WhatsApp/));

        expect(screen.getByText(/Deseja enviar a proposta para ana@email.com\?/)).toBeTruthy();
        expect(screen.queryByRole('button', { name: /registrar sem contato/ })).toBeNull();

        fireEvent.click(button(/Sim, enviar por e-mail/));
        expect((screen.getByLabelText('E-mail do cliente') as HTMLInputElement).value).toBe('ana@email.com');
    });

    it('"Voltar" na pergunta leva de volta à mensagem do WhatsApp', () => {
        startWhatsApp();
        fireEvent.click(button(/Não tem WhatsApp/));
        fireEvent.click(button(/Voltar/));

        expect(screen.getByLabelText('Mensagem que será enviada')).toBeTruthy();
    });
});

describe('FluxoContato: só e-mail', () => {
    const startEmail = () => {
        const onAttempt = mountFlow();
        choose(/Só e-mail/);
        type('E-mail', 'ana@email.com');
        fireEvent.click(button(/Continuar para o e-mail/));
        return onAttempt;
    };

    it('envia por e-mail e registra o cliente sem telefone', () => {
        const onAttempt = startEmail();

        fireEvent.click(button(/Abrir e-mail com a proposta/));
        expect(openEmail).toHaveBeenCalledTimes(1);
        expect(open).not.toHaveBeenCalled();

        fireEvent.click(button(/E-mail enviado/));
        const [saved] = onAttempt.mock.calls[0];
        expect(saved).toMatchObject({ email: 'ana@email.com', channel: 'E-mail', status: 'E-mail enviado' });
        expect(saved).not.toHaveProperty('phone');
    });

    it('não oferece "Cliente sem e-mail", e "Voltar" leva à escolha do contato', () => {
        startEmail();

        expect(screen.queryByRole('button', { name: /Cliente sem e-mail/ })).toBeNull();
        fireEvent.click(button(/Voltar/));
        expect(screen.getByRole('radio', { name: /Só e-mail/ })).toBeTruthy();
    });

    it('abre o e-mail já com o texto da proposta no corpo, sem precisar de Ctrl+V', async () => {
        class FakeClipboardItem {
            types: Record<string, Blob>;
            constructor(types: Record<string, Blob>) {
                this.types = types;
            }
        }
        const write = vi.fn(async (items: FakeClipboardItem[]) => {
            void items;
        });
        vi.stubGlobal('ClipboardItem', FakeClipboardItem);
        Object.defineProperty(navigator, 'clipboard', { value: { write }, configurable: true });

        try {
            startEmail();
            fireEvent.click(button(/Abrir e-mail com a proposta/));

            const [, content] = openEmail.mock.calls[0];
            expect(content.body).toContain('Olá, Ana!');
            expect(content.subject).not.toBe('');
            expect(write).not.toHaveBeenCalled();
            expect(screen.getByText(/já preenchido/)).toBeTruthy();

            fireEvent.click(button(/Copiar o texto/));
            const [[[item]]] = write.mock.calls;
            const html = await item.types['text/html'].text();
            expect(html).toContain('<b>Minha Empresa</b>');
        } finally {
            vi.unstubAllGlobals();
            Reflect.deleteProperty(navigator, 'clipboard');
        }
    });
});

describe('FluxoContato: cliente vindo da fila ou do detalhe', () => {
    it('começa na etapa 2 quando já tem nome e contato', () => {
        mountFlow({ prefill: { name: 'Ana Lima', phone: PHONE, email: 'ana@email.com' } });

        expect(currentStep()).toContain('Contato');
        expect((screen.getByRole('radio', { name: /Telefone e e-mail/ }) as HTMLInputElement).checked).toBe(
            true,
        );
        expect((screen.getByLabelText(/Telefone com DDD/) as HTMLInputElement).value).toBe('(11) 98765-4321');
    });
});

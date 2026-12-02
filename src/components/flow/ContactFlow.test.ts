// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import { theme } from '../../styles/theme';
import type { ContactAttempt } from '../../types/contact';
import { openEmailCompose, openWhatsApp } from '../../utils/links';
import { ContactFlow } from './ContactFlow';

vi.mock('../../utils/links', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../utils/links')>()),
    openWhatsApp: vi.fn(),
    openEmailCompose: vi.fn(),
}));

const open = vi.mocked(openWhatsApp);
const PHONE = '5511987654321';

const renderFlow = (onAttempt = vi.fn<(attempt: ContactAttempt) => void>()) => {
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(
                SettingsProvider,
                null,
                createElement(ContactFlow, {
                    prefill: { name: 'Ana Lima', phone: '' },
                    isSpreadsheetConnected: false,
                    findByPhone: () => undefined,
                    isOptedOut: () => false,
                    onAttempt,
                }),
            ),
        ),
    );
    fireEvent.change(screen.getByLabelText(/Telefone com DDD/), { target: { value: '11987654321' } });
    fireEvent.click(screen.getByRole('button', { name: /Verificar no WhatsApp/ }));
    return onAttempt;
};

const bubbleText = () => screen.getByLabelText('Mensagem que será enviada').textContent;
const button = (name: RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement;
const pressEnter = () => fireEvent.keyDown(window, { key: 'Enter' });

describe('ContactFlow: conferir o número antes de escolher a mensagem', () => {
    afterEach(() => {
        cleanup();
        open.mockClear();
        localStorage.clear();
    });

    it('"Verificar no WhatsApp" abre a conversa sem texto', () => {
        renderFlow();

        expect(open).toHaveBeenCalledTimes(1);
        expect(open).toHaveBeenCalledWith(PHONE, '', expect.anything());
        expect(button(/Mensagem enviada/).disabled).toBe(true);
    });

    it('gerar outras versões só troca o texto na tela', () => {
        renderFlow();
        const first = bubbleText();

        fireEvent.click(button(/Gerar outra versão/));
        fireEvent.click(button(/Gerar outra versão/));

        expect(bubbleText()).not.toBe(first);
        expect(open).toHaveBeenCalledTimes(1);
        expect(button(/Mensagem enviada/).disabled).toBe(true);
    });

    it('a versão escolhida vai para o WhatsApp e é ela que fica registrada', () => {
        const onAttempt = renderFlow();
        fireEvent.click(button(/Gerar outra versão/));
        const chosen = bubbleText();

        fireEvent.click(button(/Usar este texto no WhatsApp/));
        expect(open).toHaveBeenLastCalledWith(PHONE, chosen, expect.anything());

        fireEvent.click(button(/Mensagem enviada/));
        expect(onAttempt).toHaveBeenCalledWith(expect.objectContaining({ message: chosen }));
    });

    it('Enter primeiro usa o texto e, no segundo toque, registra o envio', () => {
        const onAttempt = renderFlow();
        const text = bubbleText();

        pressEnter();
        expect(open).toHaveBeenLastCalledWith(PHONE, text, expect.anything());
        expect(onAttempt).not.toHaveBeenCalled();

        pressEnter();
        expect(onAttempt).toHaveBeenCalledWith(expect.objectContaining({ message: text }));
    });
});

describe('ContactFlow: escolher e-mail em vez do telefone', () => {
    const openEmail = vi.mocked(openEmailCompose);

    const renderEmailFlow = (isEmailOptedOut: (email: string) => boolean = () => false) => {
        const onAttempt = vi.fn<(attempt: ContactAttempt) => void>();
        render(
            createElement(
                ThemeProvider,
                { theme },
                createElement(
                    SettingsProvider,
                    null,
                    createElement(ContactFlow, {
                        prefill: { name: 'Ana Lima', phone: '' },
                        isSpreadsheetConnected: false,
                        findByPhone: () => undefined,
                        isOptedOut: () => false,
                        isEmailOptedOut,
                        onAttempt,
                    }),
                ),
            ),
        );
        fireEvent.click(button(/Usar e-mail/));
        return onAttempt;
    };

    const typeEmail = (email: string) =>
        fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: email } });

    afterEach(() => {
        cleanup();
        openEmail.mockClear();
        open.mockClear();
        localStorage.clear();
    });

    it('envia por e-mail e registra o cliente sem telefone', () => {
        const onAttempt = renderEmailFlow();

        typeEmail('ana@email.com');
        fireEvent.click(button(/Abrir e-mail com a proposta/));
        expect(openEmail).toHaveBeenCalledTimes(1);
        expect(open).not.toHaveBeenCalled();

        fireEvent.click(button(/E-mail enviado/));
        const [saved] = onAttempt.mock.calls[0];
        expect(saved).toMatchObject({ email: 'ana@email.com', channel: 'E-mail', status: 'E-mail enviado' });
        expect(saved).not.toHaveProperty('phone');
    });

    it('não oferece "Cliente sem e-mail", e "Voltar" leva de novo ao telefone', () => {
        renderEmailFlow();

        expect(screen.queryByRole('button', { name: /Cliente sem e-mail/ })).toBeNull();

        fireEvent.click(button(/Voltar/));
        expect(screen.getByLabelText(/Telefone com DDD/)).toBeTruthy();
    });

    it('bloqueia o e-mail de quem pediu para não ser contatado (LGPD)', () => {
        const onAttempt = renderEmailFlow((email) => email === 'ana@email.com');

        typeEmail('ana@email.com');
        fireEvent.click(button(/Abrir e-mail com a proposta/));

        expect(screen.getByRole('alert').textContent).toContain('pediu para não ser contatado');
        expect(openEmail).not.toHaveBeenCalled();
        expect(onAttempt).not.toHaveBeenCalled();
    });
});

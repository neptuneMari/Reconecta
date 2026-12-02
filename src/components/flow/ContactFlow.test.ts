// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import { theme } from '../../styles/theme';
import type { ContactAttempt } from '../../types/contact';
import { openWhatsApp } from '../../utils/links';
import { ContactFlow } from './ContactFlow';

vi.mock('../../utils/links', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../utils/links')>()),
    openWhatsApp: vi.fn(),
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

// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import { useSettings } from '../../context/useSettings';
import { theme } from '../../styles/theme';
import { SenderNameDialog } from './SenderNameDialog';

const SenderName = () =>
    createElement('p', { 'data-testid': 'sender' }, useSettings().settings.company.senderName);

const mount = () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);

    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(SettingsProvider, null, createElement(SenderName), createElement(SenderNameDialog)),
        ),
        { container: root },
    );
    return root;
};

describe('SenderNameDialog', () => {
    beforeEach(() => localStorage.clear());

    afterEach(() => {
        cleanup();
        document.body.innerHTML = '';
    });

    it('no primeiro acesso pergunta o nome e deixa o resto do site inerte', () => {
        const root = mount();

        expect(screen.getByRole('dialog', { name: /Qual é o seu nome/ })).toBeTruthy();
        expect(root.hasAttribute('inert')).toBe(true);
        expect(root.contains(screen.getByRole('dialog'))).toBe(false);
    });

    it('não deixa salvar vazio e, com o nome, fecha e libera o site', () => {
        const root = mount();

        fireEvent.click(screen.getByRole('button', { name: /Salvar e começar/ }));
        expect(screen.getByText('Digite o seu nome.')).toBeTruthy();

        fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: '  Pamela ' } });
        fireEvent.click(screen.getByRole('button', { name: /Salvar e começar/ }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(root.hasAttribute('inert')).toBe(false);
        expect(screen.getByTestId('sender').textContent).toBe('Pamela');
    });
});

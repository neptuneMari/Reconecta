// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ConfiguracoesProvider } from '../../context/ConfiguracoesContext';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { theme } from '../../styles/theme';
import { DialogoBoasVindas } from './DialogoBoasVindas';

const Empresa = () => {
    const { company } = useConfiguracoes().configuracoes;
    return createElement('p', { 'data-testid': 'empresa' }, JSON.stringify(company));
};

const mount = () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);

    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(
                ConfiguracoesProvider,
                null,
                createElement(Empresa),
                createElement(DialogoBoasVindas),
            ),
        ),
        { container: root },
    );
    return root;
};

const salvar = () => fireEvent.click(screen.getByRole('button', { name: /Salvar e começar/ }));
const preencher = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
const empresaSalva = () => JSON.parse(screen.getByTestId('empresa').textContent ?? '{}');

describe('DialogoBoasVindas', () => {
    beforeEach(() => localStorage.clear());

    afterEach(() => {
        cleanup();
        document.body.innerHTML = '';
    });

    it('no primeiro acesso abre e deixa o resto do site inerte', () => {
        const root = mount();

        expect(screen.getByRole('dialog', { name: /Antes de começar/ })).toBeTruthy();
        expect(root.hasAttribute('inert')).toBe(true);
        expect(root.contains(screen.getByRole('dialog'))).toBe(false);
    });

    it('pede o seu nome e o nome da empresa, que começa vazio em vez de "Minha Empresa"', () => {
        mount();

        expect((screen.getByLabelText('Nome da empresa') as HTMLInputElement).value).toBe('');
        salvar();

        expect(screen.getByText('Digite o seu nome.')).toBeTruthy();
        expect(screen.getByText('Digite o nome da empresa.')).toBeTruthy();
    });

    it('salva nome, empresa e detalhes opcionais, fecha e libera o site', () => {
        const root = mount();

        preencher('Seu nome', '  Pamela ');
        preencher('Nome da empresa', ' Loja da Ana ');
        preencher('Razão social', 'Loja da Ana Ltda.');
        preencher('Telefone / WhatsApp para contato', '11987654321');
        salvar();

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(root.hasAttribute('inert')).toBe(false);
        expect(empresaSalva()).toMatchObject({
            senderName: 'Pamela',
            name: 'Loja da Ana',
            legalName: 'Loja da Ana Ltda.',
            contactPhone: '5511987654321',
        });
    });

    it('não aceita telefone inválido e abre os detalhes para mostrar o erro', () => {
        mount();

        preencher('Seu nome', 'Pamela');
        preencher('Nome da empresa', 'Loja da Ana');
        preencher('Telefone / WhatsApp para contato', '123');
        salvar();

        expect(screen.getByRole('dialog')).toBeTruthy();
        expect(screen.getByText(/Telefone inválido/)).toBeTruthy();
        expect(screen.getByText(/Mais detalhes/).closest('details')?.open).toBe(true);
    });
});

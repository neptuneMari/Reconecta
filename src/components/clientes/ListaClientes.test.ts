// @vitest-environment jsdom
import { createElement, type ComponentProps } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AcoesClientesContext, type AcoesClientes } from '../../context/useAcoesClientes';
import { theme } from '../../styles/theme';
import { makeCliente } from '../../test/factories';
import { TooltipProvider } from '../ui/Tooltip';
import { ListaClientes, PAGE_SIZE } from './ListaClientes';

const clientes = Array.from({ length: 20 }, (_, index) =>
    makeCliente({ name: `Cliente ${index + 1}`, phone: `55119${String(index).padStart(8, '0')}` }),
);

const renderList = (props: Partial<ComponentProps<typeof ListaClientes>> = {}) =>
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(
                AcoesClientesContext.Provider,
                { value: { clientes } as unknown as AcoesClientes },
                createElement(
                    TooltipProvider,
                    null,
                    createElement(ListaClientes, { clientes, emptyMessage: 'Nenhum cliente.', ...props }),
                ),
            ),
        ),
    );

const linhas = () => screen.getAllByRole('row').slice(1);
const nomes = () => linhas().map((row) => row.querySelector('strong')?.textContent);

describe('ListaClientes', () => {
    beforeEach(() => localStorage.clear());
    afterEach(cleanup);

    it(`mostra ${PAGE_SIZE} por página, com páginas numeradas e as setas`, () => {
        renderList();
        expect(linhas()).toHaveLength(PAGE_SIZE);
        expect(screen.getByText('Mostrando 1 a 8 de 20 clientes')).toBeTruthy();
        expect((screen.getByRole('button', { name: 'Página anterior' }) as HTMLButtonElement).disabled).toBe(
            true,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Página 3' }));
        expect(linhas()).toHaveLength(4);
        expect(screen.getByText('Mostrando 17 a 20 de 20 clientes')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Página 3' }).getAttribute('aria-current')).toBe('page');
        expect((screen.getByRole('button', { name: 'Próxima página' }) as HTMLButtonElement).disabled).toBe(
            true,
        );
    });

    it('muda quantos clientes aparecem por página e lembra a escolha', () => {
        renderList();
        fireEvent.change(screen.getByRole('combobox', { name: 'Clientes por página' }), {
            target: { value: '25' },
        });

        expect(linhas()).toHaveLength(20);
        expect(localStorage.getItem('reconecta:clientes-por-pagina')).toBe('25');
    });

    it('ordena pelo nome ao clicar no cabeçalho, nos dois sentidos', () => {
        renderList();

        fireEvent.click(screen.getByRole('button', { name: 'Cliente' }));
        expect(nomes()[0]).toBe('Cliente 1');
        fireEvent.click(screen.getByRole('button', { name: 'Cliente' }));
        expect(nomes()[0]).toBe('Cliente 9');
    });

    it('oferece seleção em lote, ficha, edição e contato pelo menu', () => {
        const onToggle = vi.fn();
        const onToggleAll = vi.fn();
        const onSelect = vi.fn();
        const onEdit = vi.fn();
        const onContact = vi.fn();
        renderList({ clientes: [clientes[0]], onToggle, onToggleAll, onSelect, onEdit, onContact });

        fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar Cliente 1' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar clientes visíveis' }));
        fireEvent.click(screen.getByRole('button', { name: 'Abrir ficha de Cliente 1' }));
        fireEvent.click(screen.getByRole('button', { name: 'Mais ações para Cliente 1' }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'Editar cadastro' }));
        fireEvent.click(screen.getByRole('button', { name: 'Mais ações para Cliente 1' }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'Contatar' }));

        expect(onToggle).toHaveBeenCalledWith(clientes[0].id);
        expect(onToggleAll).toHaveBeenCalledWith([clientes[0].id], true);
        expect(onSelect).toHaveBeenCalledWith(clientes[0].id);
        expect(onEdit).toHaveBeenCalledWith(clientes[0].id);
        expect(onContact).toHaveBeenCalledWith(clientes[0]);
    });
});

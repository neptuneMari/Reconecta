// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { theme } from '../../styles/theme';
import { makeCliente } from '../../test/factories';
import { ListaClientes, PAGE_SIZE } from './ListaClientes';

const clientes = Array.from({ length: 120 }, (_, index) =>
    makeCliente({ name: `Cliente ${index + 1}`, phone: `55119${String(index).padStart(8, '0')}` }),
);

const renderList = () =>
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(ListaClientes, { clientes, emptyMessage: 'Nenhum cliente.' }),
        ),
    );

describe('ListaClientes', () => {
    afterEach(cleanup);

    it(`mostra ${PAGE_SIZE} por página, com o total e as setas`, () => {
        renderList();
        expect(screen.getAllByRole('listitem')).toHaveLength(PAGE_SIZE);
        expect(screen.getByText('1–50 de 120 clientes')).toBeTruthy();
        expect((screen.getByRole('button', { name: 'Página anterior' }) as HTMLButtonElement).disabled).toBe(
            true,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
        expect(screen.getByText('51–100 de 120 clientes')).toBeTruthy();
        expect(screen.getByText('Cliente 51')).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
        expect(screen.getAllByRole('listitem')).toHaveLength(20);
        expect(screen.getByText('Página 3 de 3')).toBeTruthy();
        expect((screen.getByRole('button', { name: 'Próxima página' }) as HTMLButtonElement).disabled).toBe(
            true,
        );
    }, 20_000);

    it('oferece seleção em lote e contato rápido por linha', () => {
        const onToggle = vi.fn();
        const onToggleAll = vi.fn();
        const onContact = vi.fn();
        render(
            createElement(
                ThemeProvider,
                { theme },
                createElement(ListaClientes, {
                    clientes: [clientes[0]],
                    emptyMessage: 'Nenhum cliente.',
                    onToggle,
                    onToggleAll,
                    onContact,
                }),
            ),
        );

        fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar Cliente 1' }));
        fireEvent.click(screen.getByRole('button', { name: 'Contatar Cliente 1' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar clientes visíveis' }));

        expect(onToggle).toHaveBeenCalledWith(clientes[0].id);
        expect(onContact).toHaveBeenCalledWith(clientes[0]);
        expect(onToggleAll).toHaveBeenCalledWith([clientes[0].id], true);
    });
});

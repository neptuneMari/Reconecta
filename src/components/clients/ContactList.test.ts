// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { theme } from '../../styles/theme';
import { makeRecord } from '../../test/factories';
import { ContactList, PAGE_SIZE } from './ContactList';

const records = Array.from({ length: 120 }, (_, index) =>
    makeRecord({ name: `Cliente ${index + 1}`, phone: `55119${String(index).padStart(8, '0')}` }),
);

const renderList = () =>
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(ContactList, { records, emptyMessage: 'Nenhum cliente.' }),
        ),
    );

describe('ContactList', () => {
    afterEach(cleanup);

    it(`mostra ${PAGE_SIZE} por vez e carrega mais ao clicar`, () => {
        renderList();
        expect(screen.getAllByRole('listitem')).toHaveLength(PAGE_SIZE);
        expect(screen.getByText('Mostrando 50 de 120')).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: /Mostrar mais 50/ }));
        expect(screen.getAllByRole('listitem')).toHaveLength(100);

        fireEvent.click(screen.getByRole('button', { name: /Mostrar mais 20/ }));
        expect(screen.getAllByRole('listitem')).toHaveLength(120);
        expect(screen.queryByRole('button', { name: /Mostrar mais/ })).toBeNull();
        // Desenha 120 linhas: em computador ocupado passa dos 5 s padrão.
    }, 20_000);

    it('oferece seleção em lote e contato rápido por linha', () => {
        const onToggle = vi.fn();
        const onToggleAll = vi.fn();
        const onContact = vi.fn();
        render(
            createElement(
                ThemeProvider,
                { theme },
                createElement(ContactList, {
                    records: [records[0]],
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

        expect(onToggle).toHaveBeenCalledWith(records[0].id);
        expect(onContact).toHaveBeenCalledWith(records[0]);
        expect(onToggleAll).toHaveBeenCalledWith([records[0].id], true);
    });
});

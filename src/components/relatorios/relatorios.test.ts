// @vitest-environment jsdom
import { createElement, type ComponentProps, type ReactElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Users } from 'lucide-react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it } from 'vitest';
import { theme } from '../../styles/theme';
import { CartaoRelatorio } from './CartaoRelatorio';
import { EsperaChip, MedidorTaxa } from './CelulasTabela';
import { criarColunas } from '../ui/tabela';
import { TabelaRelatorio } from './TabelaRelatorio';

const renderComTema = (element: ReactElement) => render(createElement(ThemeProvider, { theme }, element));

afterEach(cleanup);

describe('EsperaChip', () => {
    const now = new Date(2026, 11, 20, 12);
    const diasAtras = (dias: number) => new Date(now.getTime() - dias * 24 * 60 * 60 * 1000).toISOString();
    const corDoTexto = (dias: number) => {
        renderComTema(createElement(EsperaChip, { since: diasAtras(dias), now }));
        return screen.getByText(/hoje|há/).className;
    };

    it('escreve hoje, 1 dia ou N dias', () => {
        renderComTema(createElement(EsperaChip, { since: diasAtras(0), now }));
        renderComTema(createElement(EsperaChip, { since: diasAtras(1), now }));
        renderComTema(createElement(EsperaChip, { since: diasAtras(10), now }));

        expect(screen.getByText('hoje')).toBeTruthy();
        expect(screen.getByText('há 1 dia')).toBeTruthy();
        expect(screen.getByText('há 10 dias')).toBeTruthy();
    });

    it('a cor fica mais forte a partir de 7 e de 14 dias', () => {
        const cores = [3, 7, 14].map((dias) => {
            const cor = corDoTexto(dias);
            cleanup();
            return cor;
        });

        expect(new Set(cores).size).toBe(3);
    });
});

describe('MedidorTaxa', () => {
    it('mostra a taxa e não deixa a barra passar de 100%', () => {
        const { container } = renderComTema(createElement(MedidorTaxa, { rate: 130 }));

        expect(screen.getByText('130%')).toBeTruthy();
        expect(container.querySelector('b')?.style.width).toBe('100%');
    });
});

describe('CartaoRelatorio', () => {
    const cartao = (isEmpty: boolean) => {
        const props: ComponentProps<typeof CartaoRelatorio> = {
            id: 'teste',
            title: 'Clientes',
            icon: Users,
            isEmpty,
            emptyMessage: 'Nada aqui.',
            children: createElement('p', null, 'Conteúdo'),
        };
        return createElement(CartaoRelatorio, props);
    };

    it('liga o título ao cartão e mostra o conteúdo', () => {
        renderComTema(cartao(false));

        expect(screen.getByRole('region', { name: 'Clientes' })).toBeTruthy();
        expect(screen.getByText('Conteúdo')).toBeTruthy();
    });

    it('sem dados, troca o conteúdo pela mensagem', () => {
        renderComTema(cartao(true));

        expect(screen.getByText('Nada aqui.')).toBeTruthy();
        expect(screen.queryByText('Conteúdo')).toBeNull();
    });
});

describe('TabelaRelatorio', () => {
    type Linha = { nome: string; total: number };
    const coluna = criarColunas<Linha>();
    const columns = [
        coluna.accessor('nome', { header: 'Nome' }),
        coluna.accessor('total', { header: 'Total', meta: { align: 'right' } }),
    ];
    const tabela = (rows: Linha[], pageSize?: number) =>
        renderComTema(
            createElement(TabelaRelatorio<Linha>, { columns, rows, rowKey: ({ nome }) => nome, pageSize }),
        );
    const nomes = () =>
        screen
            .getAllByRole('row')
            .slice(1)
            .map((row) => row.firstChild?.textContent);

    it('desenha cabeçalho e linhas, com números alinhados à direita', () => {
        tabela([
            { nome: 'Ana', total: 3 },
            { nome: 'Bia', total: 5 },
        ]);

        expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Nome', 'Total']);
        expect(screen.getAllByRole('row')).toHaveLength(3);
        expect(screen.getByText('5').closest('td')?.getAttribute('data-align')).toBe('right');
    });

    it('ordena ao clicar no cabeçalho', () => {
        tabela([
            { nome: 'Ana', total: 3 },
            { nome: 'Bia', total: 5 },
            { nome: 'Caio', total: 1 },
        ]);

        fireEvent.click(screen.getByRole('button', { name: 'Total' }));
        const ordem = nomes();
        fireEvent.click(screen.getByRole('button', { name: 'Total' }));

        expect([ordem, nomes()]).toEqual([
            ['Bia', 'Ana', 'Caio'],
            ['Caio', 'Ana', 'Bia'],
        ]);
    });

    it('pagina e navega entre as páginas', () => {
        tabela(
            Array.from({ length: 5 }, (_, index) => ({ nome: `Cliente ${index + 1}`, total: index })),
            2,
        );

        expect(nomes()).toEqual(['Cliente 1', 'Cliente 2']);
        fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
        expect(nomes()).toEqual(['Cliente 3', 'Cliente 4']);
        expect(screen.getByText('3–4 de 5 itens')).toBeTruthy();
    });
});

// @vitest-environment jsdom
import { createElement, type ComponentProps, type ReactElement } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { Users } from 'lucide-react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it } from 'vitest';
import { theme } from '../../styles/theme';
import { CartaoRelatorio } from './CartaoRelatorio';
import { EsperaChip, MedidorTaxa } from './CelulasTabela';
import { TabelaRelatorio } from './TabelaRelatorio';

const renderComTema = (element: ReactElement) => render(createElement(ThemeProvider, { theme }, element));

afterEach(cleanup);

describe('EsperaChip', () => {
    const now = new Date(2026, 11, 20, 12);
    const diasAtras = (dias: number) => new Date(now.getTime() - dias * 24 * 60 * 60 * 1000).toISOString();
    const corDoTexto = (dias: number) => {
        renderComTema(createElement(EsperaChip, { since: diasAtras(dias), now }));
        return getComputedStyle(screen.getByText(/hoje|há/)).color;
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
    it('desenha cabeçalho e linhas, com números alinhados à direita', () => {
        renderComTema(
            createElement(TabelaRelatorio<{ nome: string; total: number }>, {
                columns: [
                    { label: 'Nome', render: ({ nome }) => nome },
                    { label: 'Total', render: ({ total }) => total, align: 'right' },
                ],
                rows: [
                    { nome: 'Ana', total: 3 },
                    { nome: 'Bia', total: 5 },
                ],
                rowKey: ({ nome }) => nome,
            }),
        );

        expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Nome', 'Total']);
        expect(screen.getAllByRole('row')).toHaveLength(3);
        expect(screen.getByText('5').getAttribute('data-align')).toBe('right');
    });
});

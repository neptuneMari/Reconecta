// @vitest-environment jsdom
import { createElement, type ReactElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Mail, MessageCircle } from 'lucide-react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it } from 'vitest';
import { theme } from '../../styles/theme';
import { BarraSegmentada } from './BarraSegmentada';
import { BarrasHorizontais } from './BarrasHorizontais';
import { MapaRespostas } from './MapaRespostas';
import { MAX_ITENS_RANKING, Ranking } from './Ranking';

const renderComTema = (element: ReactElement) => render(createElement(ThemeProvider, { theme }, element));

const partes = [
    { name: 'WhatsApp', value: 3, color: theme.chart.whatsapp, icon: MessageCircle },
    { name: 'E-mail', value: 1, color: theme.chart.email, icon: Mail },
];

const mapaCom = (...respostas: [number, number, number][]) => {
    const mapa = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
    respostas.forEach(([dia, hora, quantidade]) => {
        mapa[dia][hora] = quantidade;
    });
    return mapa;
};

afterEach(cleanup);

describe('BarraSegmentada', () => {
    it('mostra o total, a parte de cada um e descreve tudo para leitor de tela', () => {
        renderComTema(createElement(BarraSegmentada, { segmentos: partes, totalLabel: 'clientes' }));

        expect(screen.getByRole('figure').getAttribute('aria-label')).toBe(
            '4 clientes: WhatsApp 3, E-mail 1.',
        );
        expect(screen.getByText('75%')).toBeTruthy();
        expect(screen.getByText('25%')).toBeTruthy();
    });

    it('não desenha pedaço para quem tem zero, mas mantém na legenda', () => {
        const { container } = renderComTema(
            createElement(BarraSegmentada, {
                segmentos: [partes[0], { ...partes[1], value: 0 }],
                totalLabel: 'clientes',
            }),
        );

        expect(container.querySelectorAll('[title]')).toHaveLength(1);
        expect(screen.getByText('E-mail')).toBeTruthy();
    });

    it('com tudo zerado, mostra 0% em vez de quebrar', () => {
        renderComTema(
            createElement(BarraSegmentada, {
                segmentos: partes.map((parte) => ({ ...parte, value: 0 })),
                totalLabel: 'clientes',
            }),
        );

        expect(screen.getAllByText('0%')).toHaveLength(2);
    });
});

describe('BarrasHorizontais', () => {
    it('usa o título no rótulo e calcula a porcentagem de cada barra', () => {
        renderComTema(createElement(BarrasHorizontais, { barras: partes, titulo: 'Respostas' }));

        expect(screen.getByRole('list').getAttribute('aria-label')).toBe('Respostas: WhatsApp 3, E-mail 1.');
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
        expect(screen.getByText('75%')).toBeTruthy();
    });
});

describe('Ranking', () => {
    const pessoas = (quantidade: number) =>
        Array.from({ length: quantidade }, (_, index) => ({
            name: `Pessoa ${index + 1}`,
            value: quantidade - index,
        }));

    it('numera a posição e usa singular ou plural', () => {
        renderComTema(
            createElement(Ranking, {
                itens: [
                    { name: 'Ana', value: 2 },
                    { name: 'Bia', value: 1 },
                ],
                unidade: ['cliente', 'clientes'],
                cor: theme.chart.respostas,
            }),
        );

        expect(screen.getByText('1º')).toBeTruthy();
        expect(screen.getByText('clientes', { exact: false }).textContent).toBe('2 clientes');
        expect(screen.getByText('cliente', { exact: true, selector: 'small' })).toBeTruthy();
    });

    it(`mostra no máximo ${MAX_ITENS_RANKING} e avisa quantos ficaram de fora`, () => {
        renderComTema(
            createElement(Ranking, { itens: pessoas(9), unidade: ['cliente', 'clientes'], cor: '#000' }),
        );

        expect(screen.getAllByRole('listitem')).toHaveLength(MAX_ITENS_RANKING);
        expect(screen.getByText('E mais 3.')).toBeTruthy();
    });
});

describe('MapaRespostas', () => {
    it('aponta o dia e a faixa de horário com mais respostas', () => {
        renderComTema(createElement(MapaRespostas, { mapa: mapaCom([2, 9, 3], [2, 10, 1], [4, 15, 2]) }));

        expect(screen.getByText('Terça')).toBeTruthy();
        expect(screen.getByText('8h às 10h')).toBeTruthy();
        expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
            'Mapa de respostas: mais respostas na terça, entre 8h às 10h.',
        );
    });

    it('junta respostas fora do horário na faixa mais próxima', () => {
        renderComTema(createElement(MapaRespostas, { mapa: mapaCom([1, 2, 1], [1, 23, 4]) }));

        expect(screen.getByText('Segunda')).toBeTruthy();
        expect(screen.getByText('20h às 22h')).toBeTruthy();
    });

    it('sem respostas, mostra traços e um rótulo que diz isso', () => {
        renderComTema(createElement(MapaRespostas, { mapa: mapaCom() }));

        expect(screen.getAllByText('—')).toHaveLength(2);
        expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
            'Mapa de respostas: nenhuma resposta no período.',
        );
    });

    it('ao passar o mouse num quadrinho, diz o dia, a faixa e a quantidade', () => {
        renderComTema(createElement(MapaRespostas, { mapa: mapaCom([1, 6, 1]) }));
        const primeiroQuadrinho = screen.getByText('Seg').nextElementSibling!;

        fireEvent.mouseEnter(primeiroQuadrinho);
        expect(screen.getByText('Segunda, 6h às 8h: 1 resposta')).toBeTruthy();
    });
});

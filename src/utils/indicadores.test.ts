import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente, Cliente } from '../types/cliente';
import {
    buildResumoDiario,
    buildFunil,
    buildTempoEconomizado,
    canMoveTo,
    formatDuration,
    getColunaQuadro,
} from './indicadores';

const NOW = new Date('2026-12-03T15:00:00');

const event = (type: EventoCliente['type'], date: string, description = ''): EventoCliente => ({
    id: crypto.randomUUID(),
    type,
    date: new Date(date).toISOString(),
    description,
});

const contacted = (overrides: Partial<Cliente> = {}, date = '2026-12-03T10:00:00') =>
    makeCliente({ history: [event('whatsapp', date)], ...overrides });

describe('formatDuration', () => {
    it('mostra horas e minutos de um jeito curto', () => {
        expect(formatDuration(45)).toBe('45min');
        expect(formatDuration(120)).toBe('2h');
        expect(formatDuration(250)).toBe('4h 10min');
        expect(formatDuration(0)).toBe('0min');
    });
});

describe('buildTempoEconomizado', () => {
    it('conta 3 minutos por envio, separando a semana do total', () => {
        const clientes = [
            contacted(),
            contacted({}, '2026-12-01T10:00:00'),
            contacted({}, '2026-11-10T10:00:00'),
            makeCliente({ status: 'Pendente', history: [event('importacao', '2026-12-03T09:00:00')] }),
        ];

        expect(buildTempoEconomizado(clientes, NOW)).toEqual({
            contatosSemana: 2,
            weekMinutes: 6,
            totalContatos: 3,
            totalMinutes: 9,
            contatosHoje: 1,
        });
    });
});

describe('buildFunil', () => {
    it('mostra cada etapa e quanto passou da anterior', () => {
        const clientes = [
            makeCliente({ status: 'Pendente', response: undefined }),
            contacted(),
            contacted({ response: 'Não interessado' }),
            contacted({ response: 'Interessado' }),
            contacted({ response: 'Encaminhado ao especialista' }),
        ];

        expect(
            buildFunil(clientes).map(({ label, count, fromPrevious }) => [label, count, fromPrevious]),
        ).toEqual([
            ['Na base', 5, undefined],
            ['Contatados', 4, 80],
            ['Responderam', 3, 75],
            ['Interessados', 2, 67],
            ['Encaminhados', 1, 50],
        ]);
    });

    it('sem clientes, não divide por zero', () => {
        expect(buildFunil([]).every(({ fromPrevious }) => !fromPrevious)).toBe(true);
    });
});

describe('quadro de clientes', () => {
    it('coloca cada cliente na coluna certa e deixa de fora quem não pode ser contatado', () => {
        expect(getColunaQuadro(makeCliente({ status: 'Pendente', response: undefined }))).toBe('Pendente');
        expect(getColunaQuadro(contacted())).toBe('Aguardando resposta');
        expect(getColunaQuadro(contacted({ response: 'Interessado' }))).toBe('Interessado');
        expect(getColunaQuadro(makeCliente({ status: 'Não deseja contato' }))).toBeUndefined();
        expect(getColunaQuadro(makeCliente({ status: 'Sem contato' }))).toBeUndefined();
    });

    it('só move para colunas de resposta quem já recebeu a proposta', () => {
        const pending = makeCliente({ status: 'Pendente', response: undefined });
        expect(canMoveTo(pending, 'Interessado')).toBe(false);
        expect(canMoveTo(contacted(), 'Interessado')).toBe(true);
        expect(canMoveTo(contacted(), 'Pendente')).toBe(false);
        expect(canMoveTo(contacted(), 'Aguardando resposta')).toBe(false);
    });
});

describe('buildResumoDiario', () => {
    it('resume o dia em um texto pronto para colar', () => {
        const clientes = [
            contacted({
                history: [
                    event('whatsapp', '2026-12-03T10:00:00'),
                    event('resposta', '2026-12-03T11:00:00', 'Resposta registrada: Interessado'),
                ],
            }),
            contacted(),
            makeCliente({ status: 'Pendente' }),
        ];

        const summary = buildResumoDiario(clientes, NOW);
        expect(summary).toContain('Resumo de 03/12/2026');
        expect(summary).toContain('2 contatos enviados (cerca de 6min economizados)');
        expect(summary).toContain('1 respostas registradas');
        expect(summary).toContain('1 interessados e 0 encaminhados');
        expect(summary).toContain('1 clientes ainda pendentes');
    });
});

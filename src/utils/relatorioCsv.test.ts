import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { buildPeriodCsv, periodCsvFileName, toCsvCell } from './relatorioCsv';

const range = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 31, 23, 59, 59) };
const event = (date: string) => ({
    id: date,
    date,
    type: 'cadastro' as const,
    description: 'Cliente cadastrado',
});

describe('reportCsv', () => {
    it('protege contra fórmulas do Excel e escapa aspas', () => {
        expect(toCsvCell('=SOMA(A1)')).toBe(`"'=SOMA(A1)"`);
        expect(toCsvCell('  =1+1')).toBe(`"'  =1+1"`);
        expect(toCsvCell('Ana "Aninha"')).toBe('"Ana ""Aninha"""');
    });

    it('exporta só quem teve movimento no período, com os campos escolhidos', () => {
        const inside = makeCliente({ name: 'Ana', history: [event('2026-12-10T12:00:00.000Z')] });
        const outside = makeCliente({ name: 'Bruno', history: [event('2026-10-10T12:00:00.000Z')] });

        const csv = buildPeriodCsv([inside, outside], range, ['name', 'status']);

        expect(csv.split('\r\n')).toEqual(['"Nome";"Status"', '"Ana";"WhatsApp enviado"']);
    });

    it('dá ao arquivo o nome do período', () => {
        expect(periodCsvFileName(range)).toBe('relatorio-clientes-2026-12-01-2026-12-31.csv');
    });
});

import { describe, expect, it } from 'vitest';
import { makeCliente } from '../../test/factories';
import { ALL_EXPORT_FIELDS } from '../../utils/relatorioCsv';
import { buildResumo } from '../../utils/relatorios';
import { loadWorkbook } from './excel';
import { buildRelatorioExcel } from './relatorioExcel';

describe('relatório em Excel', () => {
    it('tem a aba Resumo com os números e a aba Clientes só com quem teve atividade no período', async () => {
        const range = { start: new Date('2026-12-01T00:00:00'), end: new Date('2026-12-10T23:59:59') };
        const ativo = makeCliente({
            name: 'Ana Souza',
            history: [{ id: '1', type: 'whatsapp', date: '2026-12-05T10:00:00.000Z', description: '' }],
        });
        const antigo = makeCliente({
            name: 'Bia Lima',
            history: [{ id: '2', type: 'whatsapp', date: '2026-10-05T10:00:00.000Z', description: '' }],
        });
        const buffer = await buildRelatorioExcel({
            clientes: [ativo, antigo],
            range,
            periodo: 'personalizado',
            resumo: buildResumo([ativo, antigo], range),
            campos: ALL_EXPORT_FIELDS,
        });
        const { workbook } = await loadWorkbook(buffer);
        const resumo = workbook.getWorksheet('Resumo')!;
        expect(resumo.getRow(3).values).toEqual([undefined, 'Contatos realizados', '1', '', '']);
        const clientes = workbook.getWorksheet('Clientes')!;
        expect(clientes.rowCount).toBe(2);
        expect(clientes.getRow(2).getCell(1).value).toBe('Ana Souza');
    });
});

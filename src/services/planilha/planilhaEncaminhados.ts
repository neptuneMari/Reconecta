import type * as ExcelJS from 'exceljs';
import type { Cliente } from '../../types/cliente';
import { formatOptionalPhone } from '../../utils/telefone';
import { getForwarded, getForwardedDate } from '../../utils/clientes';
import { createSheet, newWorkbook, toExcelUtc } from './excel';

const COLUMNS: Partial<ExcelJS.Column>[] = [
    { header: 'Nome', key: 'name', width: 30 },
    { header: 'Telefone', key: 'phone', width: 20 },
    { header: 'E-mail', key: 'email', width: 32 },
    { header: 'Canal do contato', key: 'channel', width: 16 },
    { header: 'Especialista', key: 'specialist', width: 22 },
    { header: 'Encaminhado em', key: 'forwardedAt', width: 18, style: { numFmt: 'dd/mm/yyyy hh:mm' } },
    { header: 'Observações', key: 'notes', width: 40 },
];

export const buildForwardedBuffer = async (clientes: Cliente[]): Promise<ArrayBuffer> => {
    const workbook = await newWorkbook();
    const sheet = createSheet(workbook, COLUMNS);

    getForwarded(clientes).forEach((cliente) => {
        const forwardedAt = getForwardedDate(cliente);
        sheet.addRow({
            name: cliente.name,
            phone: formatOptionalPhone(cliente.phone),
            email: cliente.email ?? '',
            channel: cliente.channel,
            specialist: cliente.specialist ?? '',
            forwardedAt: forwardedAt ? toExcelUtc(forwardedAt) : '',
            notes: cliente.notes ?? '',
        });
    });

    sheet.autoFilter = { from: 'A1', to: { row: 1, column: COLUMNS.length } };
    return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
};

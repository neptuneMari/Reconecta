import type * as ExcelJS from 'exceljs';
import type { ContactRecord } from '../../types/contact';
import { formatOptionalPhone } from '../../utils/phone';
import { getForwarded, getForwardedDate } from '../../utils/records';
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

export const buildForwardedBuffer = async (records: ContactRecord[]): Promise<ArrayBuffer> => {
    const workbook = await newWorkbook();
    const sheet = createSheet(workbook, COLUMNS);

    getForwarded(records).forEach((record) => {
        const forwardedAt = getForwardedDate(record);
        sheet.addRow({
            name: record.name,
            phone: formatOptionalPhone(record.phone),
            email: record.email ?? '',
            channel: record.channel,
            specialist: record.specialist ?? '',
            forwardedAt: forwardedAt ? toExcelUtc(forwardedAt) : '',
            notes: record.notes ?? '',
        });
    });

    sheet.autoFilter = { from: 'A1', to: { row: 1, column: COLUMNS.length } };
    return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
};

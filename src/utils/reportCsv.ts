import type { ContactRecord } from '../types/contact';
import { toInputDate, type DateRange } from './reports';

export const REPORT_EXPORT_FIELDS = [
    { id: 'name', label: 'Nome', value: (record: ContactRecord) => record.name },
    { id: 'phone', label: 'Telefone', value: (record: ContactRecord) => record.phone ?? '' },
    { id: 'email', label: 'E-mail', value: (record: ContactRecord) => record.email ?? '' },
    { id: 'channel', label: 'Canal', value: (record: ContactRecord) => record.channel },
    { id: 'status', label: 'Status', value: (record: ContactRecord) => record.status },
    { id: 'response', label: 'Resposta', value: (record: ContactRecord) => record.response ?? '' },
    { id: 'specialist', label: 'Especialista', value: (record: ContactRecord) => record.specialist ?? '' },
    { id: 'responsible', label: 'Responsável', value: (record: ContactRecord) => record.responsible ?? '' },
    { id: 'createdAt', label: 'Cadastro', value: (record: ContactRecord) => record.createdAt },
    {
        id: 'nextFollowUpAt',
        label: 'Próximo retorno',
        value: (record: ContactRecord) => record.nextFollowUpAt ?? '',
    },
] as const;

export type ExportField = (typeof REPORT_EXPORT_FIELDS)[number]['id'];

export const ALL_EXPORT_FIELDS: ExportField[] = REPORT_EXPORT_FIELDS.map(({ id }) => id);

const FORMULA_START = /^[=+\-@\t\r]/;

/** Protege contra fórmulas (o Excel executaria "=..." ao abrir) e escapa aspas. */
export const toCsvCell = (value: string): string => {
    const safe = FORMULA_START.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
};

const isInRange = (date: string, { start, end }: DateRange) =>
    new Date(date) >= start && new Date(date) <= end;

export const buildPeriodCsv = (
    records: ContactRecord[],
    range: DateRange,
    selectedFields: ExportField[],
): string => {
    const fields = REPORT_EXPORT_FIELDS.filter(({ id }) => selectedFields.includes(id));
    const rows = records
        .filter(({ history }) => history.some(({ date }) => isInRange(date, range)))
        .map((record) => fields.map(({ value }) => value(record)));

    return [fields.map(({ label }) => label), ...rows]
        .map((row) => row.map(toCsvCell).join(';'))
        .join('\r\n');
};

export const periodCsvFileName = ({ start, end }: DateRange): string =>
    `relatorio-clientes-${toInputDate(start)}-${toInputDate(end)}.csv`;

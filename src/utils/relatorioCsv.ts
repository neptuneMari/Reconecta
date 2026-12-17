import type { Cliente } from '../types/cliente';
import { toInputDate, type DateRange } from './relatorios';

export const REPORT_EXPORT_FIELDS = [
    { id: 'name', label: 'Nome', value: (cliente: Cliente) => cliente.name },
    { id: 'phone', label: 'Telefone', value: (cliente: Cliente) => cliente.phone ?? '' },
    { id: 'email', label: 'E-mail', value: (cliente: Cliente) => cliente.email ?? '' },
    { id: 'channel', label: 'Canal', value: (cliente: Cliente) => cliente.channel },
    { id: 'status', label: 'Status', value: (cliente: Cliente) => cliente.status },
    { id: 'response', label: 'Resposta', value: (cliente: Cliente) => cliente.response ?? '' },
    { id: 'specialist', label: 'Especialista', value: (cliente: Cliente) => cliente.specialist ?? '' },
    { id: 'responsible', label: 'Responsável', value: (cliente: Cliente) => cliente.responsible ?? '' },
    { id: 'createdAt', label: 'Cadastro', value: (cliente: Cliente) => cliente.createdAt },
    {
        id: 'nextFollowUpAt',
        label: 'Próximo retorno',
        value: (cliente: Cliente) => cliente.nextFollowUpAt ?? '',
    },
] as const;

export type ExportField = (typeof REPORT_EXPORT_FIELDS)[number]['id'];

export const ALL_EXPORT_FIELDS: ExportField[] = REPORT_EXPORT_FIELDS.map(({ id }) => id);

const FORMULA_START = /^(?:[\t\r\n]|\s*[=+\-@])/;

export const toCsvCell = (value: string): string => {
    const safe = FORMULA_START.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
};

const isInRange = (date: string, { start, end }: DateRange) =>
    new Date(date) >= start && new Date(date) <= end;

export const buildPeriodCsv = (
    clientes: Cliente[],
    range: DateRange,
    selectedFields: ExportField[],
): string => {
    const fields = REPORT_EXPORT_FIELDS.filter(({ id }) => selectedFields.includes(id));
    const rows = clientes
        .filter(({ history }) => history.some(({ date }) => isInRange(date, range)))
        .map((cliente) => fields.map(({ value }) => value(cliente)));

    return [fields.map(({ label }) => label), ...rows]
        .map((row) => row.map(toCsvCell).join(';'))
        .join('\r\n');
};

export const periodCsvFileName = ({ start, end }: DateRange): string =>
    `relatorio-clientes-${toInputDate(start)}-${toInputDate(end)}.csv`;

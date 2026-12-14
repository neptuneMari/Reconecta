import type * as ExcelJS from 'exceljs';
import type { TipoEvento, Cliente } from '../../types/cliente';
import { formatOptionalPhone, normalizeStoredPhone } from '../../utils/telefone';
import {
    getChaveContato,
    migrateResponse,
    normalizeChannel,
    normalizeClientes,
    normalizeStatus,
} from '../../utils/clientes';
import { cellText, createSheet, loadWorkbook, newWorkbook, toExcelUtc } from './excel';

const HEADERS = {
    name: 'Nome',
    phone: 'Telefone',
    hasWhatsApp: 'Possui WhatsApp',
    email: 'E-mail',
    channel: 'Canal utilizado',
    status: 'Status do envio',
    date: 'Data do cadastro',
    time: 'Horário do cadastro',
    lastContact: 'Último contato',
    failureReason: 'Motivo da falha',
    response: 'Resposta do cliente',
    notes: 'Observações',
    specialist: 'Especialista',
    responsible: 'Responsável',
    nextFollowUpAt: 'Próximo retorno',
} as const;

const LEGACY_HEADERS: Record<string, string> = {
    Data: HEADERS.date,
    Horário: HEADERS.time,
};

const COLUMNS: Partial<ExcelJS.Column>[] = [
    { header: HEADERS.name, key: 'name', width: 30 },
    { header: HEADERS.phone, key: 'phone', width: 20 },
    { header: HEADERS.hasWhatsApp, key: 'hasWhatsApp', width: 17 },
    { header: HEADERS.email, key: 'email', width: 32 },
    { header: HEADERS.channel, key: 'channel', width: 16 },
    { header: HEADERS.status, key: 'status', width: 18 },
    { header: HEADERS.date, key: 'date', width: 17, style: { numFmt: 'dd/mm/yyyy' } },
    { header: HEADERS.time, key: 'time', width: 20, style: { numFmt: 'hh:mm' } },
    { header: HEADERS.lastContact, key: 'lastContact', width: 18, style: { numFmt: 'dd/mm/yyyy hh:mm' } },
    { header: HEADERS.failureReason, key: 'failureReason', width: 40 },
    { header: HEADERS.response, key: 'response', width: 22 },
    { header: HEADERS.notes, key: 'notes', width: 40 },
    { header: HEADERS.specialist, key: 'specialist', width: 24 },
    { header: HEADERS.responsible, key: 'responsible', width: 24 },
    { header: HEADERS.nextFollowUpAt, key: 'nextFollowUpAt', width: 18, style: { numFmt: 'dd/mm/yyyy' } },
];

const CONTACT_EVENTS: TipoEvento[] = ['whatsapp', 'email', 'sem-contato'];

const DATA_SHEET_NAME = 'Dados';
const DATA_SHEET_VERSION = 'reconecta-dados-v1';
const isDataSheetVersion = (text: string): boolean => text.endsWith('-dados-v1');
const MAX_CELL_LENGTH = 32_767;

const fromExcelDateTime = (dateValue: ExcelJS.CellValue, timeValue: ExcelJS.CellValue): string => {
    let year: number, month: number, day: number;

    if (dateValue instanceof Date) {
        [year, month, day] = [dateValue.getUTCFullYear(), dateValue.getUTCMonth(), dateValue.getUTCDate()];
    } else {
        const [d, m, y] = String(dateValue ?? '')
            .split('/')
            .map(Number);
        if (!d || !m || !y) return new Date().toISOString();
        [year, month, day] = [y, m - 1, d];
    }

    const [hours = 0, minutes = 0] =
        timeValue instanceof Date
            ? [timeValue.getUTCHours(), timeValue.getUTCMinutes()]
            : String(timeValue ?? '')
                  .split(':')
                  .map(Number);

    return new Date(year, month, day, hours || 0, minutes || 0).toISOString();
};

const getLastContactDate = ({ history }: Cliente): string | undefined =>
    history.findLast(({ type }) => CONTACT_EVENTS.includes(type))?.date;

const addDataSheet = (workbook: ExcelJS.Workbook, clientes: Cliente[]) => {
    const data = workbook.addWorksheet(DATA_SHEET_NAME, { state: 'veryHidden' });
    data.getCell(1, 1).value = DATA_SHEET_VERSION;

    clientes.forEach((cliente) => {
        const json = JSON.stringify(cliente);
        if (json.length <= MAX_CELL_LENGTH) data.addRow([json]);
    });
};

const readDataSheet = (workbook: ExcelJS.Workbook): Map<string, Cliente> => {
    const byKey = new Map<string, Cliente>();
    const data = workbook.getWorksheet(DATA_SHEET_NAME);
    if (!data || !isDataSheetVersion(cellText(data.getCell(1, 1).value))) return byKey;

    data.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        try {
            const cliente = JSON.parse(cellText(row.getCell(1).value)) as Cliente;
            const phone = (cliente?.phone && normalizeStoredPhone(cliente.phone)) || undefined;
            const key = getChaveContato({ phone, email: cliente?.email });
            if (key) byKey.set(key, { ...cliente, phone });
        } catch {
            return;
        }
    });

    return byKey;
};

export const buildWorkbookBuffer = async (clientes: Cliente[]): Promise<ArrayBuffer> => {
    const workbook = await newWorkbook();
    const sheet = createSheet(workbook, COLUMNS);

    clientes.forEach((cliente) => {
        const lastContact = getLastContactDate(cliente);
        sheet.addRow({
            name: cliente.name,
            phone: formatOptionalPhone(cliente.phone),
            hasWhatsApp: cliente.hasWhatsApp ? 'Sim' : 'Não',
            email: cliente.email ?? '',
            channel: cliente.channel,
            status: cliente.status,
            date: toExcelUtc(cliente.createdAt, { withTime: false }),
            time: toExcelUtc(cliente.createdAt, { withDate: false }),
            lastContact: lastContact ? toExcelUtc(lastContact) : '',
            failureReason: cliente.failureReason ?? '',
            response: cliente.response ?? '',
            notes: cliente.notes ?? '',
            specialist: cliente.specialist ?? '',
            responsible: cliente.responsible ?? '',
            nextFollowUpAt: cliente.nextFollowUpAt
                ? toExcelUtc(cliente.nextFollowUpAt, { withTime: false })
                : '',
        });
    });

    sheet.autoFilter = { from: 'A1', to: { row: 1, column: COLUMNS.length } };
    addDataSheet(workbook, clientes);

    return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
};

export const parseWorkbook = async (buffer: ArrayBuffer): Promise<Cliente[]> => {
    const { workbook, sheet } = await loadWorkbook(buffer);
    if (!sheet) return [];

    const headerIndex = new Map<string, number>();
    sheet.getRow(1).eachCell((cell, column) => {
        const text = cellText(cell.value);
        headerIndex.set(LEGACY_HEADERS[text] ?? text, column);
    });

    const rawCell = (row: ExcelJS.Row, header: string): ExcelJS.CellValue => {
        const column = headerIndex.get(header);
        return column ? row.getCell(column).value : null;
    };
    const read = (row: ExcelJS.Row, header: string): string => cellText(rawCell(row, header)).trim();

    const full = readDataSheet(workbook);
    const clientes: Cliente[] = [];

    sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const phone = normalizeStoredPhone(read(row, HEADERS.phone)) || undefined;
        const email = read(row, HEADERS.email) || undefined;
        const name = read(row, HEADERS.name);
        const key = getChaveContato({ phone, email: email?.includes('@') ? email : undefined });
        if (!key || !name) return;

        const saved = full.get(key);
        const createdAt =
            saved?.createdAt ?? fromExcelDateTime(rawCell(row, HEADERS.date), rawCell(row, HEADERS.time));
        const nextFollowUpValue = rawCell(row, HEADERS.nextFollowUpAt);
        const hasFollowUpColumn = headerIndex.has(HEADERS.nextFollowUpAt);
        const hasResponsibleColumn = headerIndex.has(HEADERS.responsible);

        clientes.push({
            id: saved?.id ?? crypto.randomUUID(),
            createdAt,
            updatedAt: saved?.updatedAt ?? createdAt,
            name,
            ...(phone && { phone }),
            hasWhatsApp: read(row, HEADERS.hasWhatsApp) === 'Sim',
            email,
            channel: normalizeChannel(read(row, HEADERS.channel)),
            status: normalizeStatus(read(row, HEADERS.status)),
            failureReason: read(row, HEADERS.failureReason) || undefined,
            response: migrateResponse(read(row, HEADERS.response)),
            notes: read(row, HEADERS.notes) || undefined,
            specialist: read(row, HEADERS.specialist) || undefined,
            responsible: hasResponsibleColumn
                ? read(row, HEADERS.responsible) || undefined
                : saved?.responsible,
            tags: saved?.tags ?? [],
            preferredChannel: saved?.preferredChannel,
            nextFollowUpAt: hasFollowUpColumn
                ? nextFollowUpValue
                    ? fromExcelDateTime(nextFollowUpValue, null)
                    : undefined
                : saved?.nextFollowUpAt,
            followUpNote: saved?.followUpNote,
            followUpTime: saved?.followUpTime,
            followUpMinutes: saved?.followUpMinutes,
            followUpChannel: saved?.followUpChannel,
            message: saved?.message ?? '',
            history: saved?.history ?? [],
        });
    });

    return normalizeClientes(clientes);
};

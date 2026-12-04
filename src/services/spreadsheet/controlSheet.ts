import type * as ExcelJS from 'exceljs';
import type {
    ClientResponse,
    ContactChannel,
    ContactEventType,
    ContactRecord,
    ContactStatus,
} from '../../types/contact';
import { formatOptionalPhone, normalizeStoredPhone } from '../../utils/phone';
import { getContactKey, normalizeRecords } from '../../utils/records';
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

const CONTACT_EVENTS: ContactEventType[] = ['whatsapp', 'email', 'sem-contato'];

const DATA_SHEET_NAME = 'Dados';
const DATA_SHEET_VERSION = 'venngo-dados-v1';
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

const getLastContactDate = ({ history }: ContactRecord): string | undefined =>
    history.findLast(({ type }) => CONTACT_EVENTS.includes(type))?.date;

const addDataSheet = (workbook: ExcelJS.Workbook, records: ContactRecord[]) => {
    const data = workbook.addWorksheet(DATA_SHEET_NAME, { state: 'veryHidden' });
    data.getCell(1, 1).value = DATA_SHEET_VERSION;

    records.forEach((record) => {
        const json = JSON.stringify(record);
        if (json.length <= MAX_CELL_LENGTH) data.addRow([json]);
    });
};

const readDataSheet = (workbook: ExcelJS.Workbook): Map<string, ContactRecord> => {
    const byKey = new Map<string, ContactRecord>();
    const data = workbook.getWorksheet(DATA_SHEET_NAME);
    if (!data || cellText(data.getCell(1, 1).value) !== DATA_SHEET_VERSION) return byKey;

    data.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        try {
            const record = JSON.parse(cellText(row.getCell(1).value)) as ContactRecord;
            const phone = (record?.phone && normalizeStoredPhone(record.phone)) || undefined;
            const key = getContactKey({ phone, email: record?.email });
            if (key) byKey.set(key, { ...record, phone });
        } catch {
            return;
        }
    });

    return byKey;
};

export const buildWorkbookBuffer = async (records: ContactRecord[]): Promise<ArrayBuffer> => {
    const workbook = await newWorkbook();
    const sheet = createSheet(workbook, COLUMNS);

    records.forEach((record) => {
        const lastContact = getLastContactDate(record);
        sheet.addRow({
            name: record.name,
            phone: formatOptionalPhone(record.phone),
            hasWhatsApp: record.hasWhatsApp ? 'Sim' : 'Não',
            email: record.email ?? '',
            channel: record.channel,
            status: record.status,
            date: toExcelUtc(record.createdAt, { withTime: false }),
            time: toExcelUtc(record.createdAt, { withDate: false }),
            lastContact: lastContact ? toExcelUtc(lastContact) : '',
            failureReason: record.failureReason ?? '',
            response: record.response ?? '',
            notes: record.notes ?? '',
            specialist: record.specialist ?? '',
            responsible: record.responsible ?? '',
            nextFollowUpAt: record.nextFollowUpAt
                ? toExcelUtc(record.nextFollowUpAt, { withTime: false })
                : '',
        });
    });

    sheet.autoFilter = { from: 'A1', to: { row: 1, column: COLUMNS.length } };
    addDataSheet(workbook, records);

    return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
};

export const parseWorkbook = async (buffer: ArrayBuffer): Promise<ContactRecord[]> => {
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
    const records: ContactRecord[] = [];

    sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const phone = normalizeStoredPhone(read(row, HEADERS.phone)) || undefined;
        const email = read(row, HEADERS.email) || undefined;
        const name = read(row, HEADERS.name);
        const key = getContactKey({ phone, email: email?.includes('@') ? email : undefined });
        if (!key || !name) return;

        const saved = full.get(key);
        const createdAt =
            saved?.createdAt ?? fromExcelDateTime(rawCell(row, HEADERS.date), rawCell(row, HEADERS.time));
        const nextFollowUpValue = rawCell(row, HEADERS.nextFollowUpAt);
        const hasFollowUpColumn = headerIndex.has(HEADERS.nextFollowUpAt);
        const hasResponsibleColumn = headerIndex.has(HEADERS.responsible);

        records.push({
            id: saved?.id ?? crypto.randomUUID(),
            createdAt,
            updatedAt: saved?.updatedAt ?? createdAt,
            name,
            ...(phone && { phone }),
            hasWhatsApp: read(row, HEADERS.hasWhatsApp) === 'Sim',
            email,
            channel: (read(row, HEADERS.channel) || 'Nenhum') as ContactChannel,
            status: (read(row, HEADERS.status) || 'Sem contato') as ContactStatus,
            failureReason: read(row, HEADERS.failureReason) || undefined,
            response: (read(row, HEADERS.response) || undefined) as ClientResponse | undefined,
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
            message: saved?.message ?? '',
            history: saved?.history ?? [],
        });
    });

    return normalizeRecords(records);
};

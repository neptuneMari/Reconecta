import ExcelJS from 'exceljs';
import type { ContactRecord } from '../../types/contact';
import { normalizeBrazilianPhone } from '../../utils/phone';
import { normalizeText } from '../../utils/search';
import { isValidEmail } from '../../utils/links';
import { getContactKey, normalizeEmail, type ImportRow } from '../../utils/records';
import { cellText, createSheet, loadWorkbook } from './excel';

export type ImportIssueType =
    | 'Nome vazio'
    | 'Telefone inválido'
    | 'E-mail inválido'
    | 'Sem telefone e sem e-mail'
    | 'Duplicado na planilha'
    | 'Já cadastrado'
    | 'Pediu para sair';

export interface ImportIssue {
    row: number;
    name: string;
    phone: string;
    type: ImportIssueType;
}

export interface ImportPreview {
    fileName: string;
    totalRows: number;
    valid: ImportRow[];
    issues: ImportIssue[];
}

type ImportField = 'name' | 'phone' | 'email';

const DUPLICATE_ISSUES: ImportIssueType[] = ['Duplicado na planilha', 'Já cadastrado', 'Pediu para sair'];

const HEADER_ALIASES: Record<ImportField, string[]> = {
    name: ['nome', 'nome completo', 'cliente'],
    phone: ['telefone', 'celular', 'whatsapp', 'fone', 'telefone com ddd'],
    email: ['e-mail', 'email', 'e mail'],
};

const INSTRUCTIONS = [
    'Como preencher:',
    '1. Uma linha por cliente, na aba "Clientes". Não mude os nomes das colunas.',
    '2. Nome é obrigatório. Preencha o Telefone, o E-mail ou os dois.',
    '3. Telefone com DDD, com ou sem máscara: (11) 98765-4321 ou 11987654321.',
    '4. Telefones ou e-mails repetidos, ou já cadastrados, são ignorados na importação.',
];

export const countIssues = (issues: ImportIssue[]) => {
    const duplicates = issues.filter(({ type }) => DUPLICATE_ISSUES.includes(type)).length;
    return { duplicates, errors: issues.length - duplicates };
};

export const buildTemplateBuffer = async (): Promise<ArrayBuffer> => {
    const workbook = new ExcelJS.Workbook();
    createSheet(workbook, [
        { header: 'Nome', key: 'name', width: 32 },
        { header: 'Telefone', key: 'phone', width: 20 },
        { header: 'E-mail', key: 'email', width: 34 },
    ]);

    const help = workbook.addWorksheet('Instruções');
    help.getColumn(1).width = 90;
    INSTRUCTIONS.forEach((line, index) => {
        help.getCell(index + 1, 1).value = line;
    });
    help.getCell(1, 1).font = { bold: true };

    return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
};

export const parseImportFile = async (
    buffer: ArrayBuffer,
    fileName: string,
    existing: ContactRecord[],
): Promise<ImportPreview> => {
    const { sheet } = await loadWorkbook(buffer);
    const preview: ImportPreview = { fileName, totalRows: 0, valid: [], issues: [] };
    if (!sheet) return preview;

    const columns: Partial<Record<ImportField, number>> = {};
    sheet.getRow(1).eachCell((cell, column) => {
        const text = normalizeText(cellText(cell.value));
        (Object.keys(HEADER_ALIASES) as ImportField[]).forEach((key) => {
            if (!columns[key] && HEADER_ALIASES[key].includes(text)) columns[key] = column;
        });
    });

    const byPhone = new Map<string, ContactRecord>();
    const byEmail = new Map<string, ContactRecord>();
    const optedOutEmails = new Set<string>();
    existing.forEach((record) => {
        if (record.phone) byPhone.set(record.phone, record);
        if (!record.email) return;
        const email = normalizeEmail(record.email);
        if (!byEmail.has(email)) byEmail.set(email, record);
        if (record.status === 'Não deseja contato') optedOutEmails.add(email);
    });
    const findKnown = (phone: string | null, email?: string) =>
        phone ? byPhone.get(phone) : email ? byEmail.get(normalizeEmail(email)) : undefined;
    const isOptedOutEmail = (email?: string) =>
        Boolean(email) && optedOutEmails.has(normalizeEmail(email ?? ''));
    const seen = new Set<string>();

    sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const read = (column?: number) => (column ? cellText(row.getCell(column).value).trim() : '');
        const name = read(columns.name).replace(/\s+/g, ' ');
        const rawPhone = read(columns.phone);
        const email = read(columns.email) || undefined;

        if (!name && !rawPhone && !email) return;
        preview.totalRows += 1;

        const phone = normalizeBrazilianPhone(rawPhone);
        const issue = (type: ImportIssueType) =>
            preview.issues.push({ row: rowNumber, name: name || '—', phone: rawPhone || email || '—', type });

        if (!name) return issue('Nome vazio');
        if (rawPhone && !phone) return issue('Telefone inválido');
        if (email && !isValidEmail(email)) return issue('E-mail inválido');
        if (!phone && !email) return issue('Sem telefone e sem e-mail');

        const key = getContactKey({ phone: phone ?? undefined, email });
        if (!key || seen.has(key)) return issue('Duplicado na planilha');
        seen.add(key);

        const known = findKnown(phone, email);
        if (known?.status === 'Não deseja contato' || isOptedOutEmail(email)) return issue('Pediu para sair');
        if (known) return issue('Já cadastrado');

        preview.valid.push({ name, ...(phone && { phone }), email });
    });

    return preview;
};

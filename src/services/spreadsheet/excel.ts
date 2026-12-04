import type * as ExcelJS from 'exceljs';

// O ExcelJS é grande: só é baixado quando alguma planilha é lida ou gerada.
export const newWorkbook = async (): Promise<ExcelJS.Workbook> => {
    const module = await import('exceljs');
    const { Workbook } = (module as { default?: typeof ExcelJS }).default ?? module;
    return new Workbook();
};

export const SHEET_NAME = 'Clientes';
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const HEADER_COLOR = 'FFD7141A';

export const createSheet = (workbook: ExcelJS.Workbook, columns: Partial<ExcelJS.Column>[]) => {
    const sheet = workbook.addWorksheet(SHEET_NAME, { views: [{ state: 'frozen', ySplit: 1 }] });
    sheet.columns = columns;

    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_COLOR } };

    return sheet;
};

export const loadWorkbook = async (buffer: ArrayBuffer) => {
    const workbook = await newWorkbook();
    await workbook.xlsx.load(buffer);
    return { workbook, sheet: workbook.getWorksheet(SHEET_NAME) ?? workbook.worksheets[0] };
};

export const cellText = (value: ExcelJS.CellValue): string => {
    if (value === null || value === undefined) return '';
    if (value instanceof Date) return value.toISOString();
    if (typeof value !== 'object') return String(value);
    if ('text' in value) return String(value.text);
    if ('richText' in value) return value.richText.map(({ text }) => text).join('');
    if ('result' in value) return String(value.result ?? '');
    return String(value);
};

export const toExcelUtc = (iso: string, { withDate = true, withTime = true } = {}): Date => {
    const date = new Date(iso);
    return new Date(
        Date.UTC(
            withDate ? date.getFullYear() : 1899,
            withDate ? date.getMonth() : 11,
            withDate ? date.getDate() : 30,
            withTime ? date.getHours() : 0,
            withTime ? date.getMinutes() : 0,
        ),
    );
};

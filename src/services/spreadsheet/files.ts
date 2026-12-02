import type { ContactRecord } from '../../types/contact';
import { buildWorkbookInBackground } from './buildInBackground';
import { parseWorkbook } from './controlSheet';
import { toInputDate } from '../../utils/reports';
import { XLSX_MIME } from './excel';
import { buildForwardedBuffer } from './forwardedSheet';
import { buildTemplateBuffer } from './importSheet';

const EXCEL_TYPES: FilePickerAcceptType[] = [
    { description: 'Planilha do Excel', accept: { [XLSX_MIME]: ['.xlsx'] } },
];

export const supportsFileSystemAccess = (): boolean =>
    typeof window !== 'undefined' && 'showSaveFilePicker' in window;

export const pickNewSpreadsheet = (): Promise<FileSystemFileHandle> =>
    window.showSaveFilePicker({ suggestedName: 'clientes-venngo.xlsx', types: EXCEL_TYPES });

export const pickExistingSpreadsheet = async (): Promise<FileSystemFileHandle> => {
    const [handle] = await window.showOpenFilePicker({ types: EXCEL_TYPES, multiple: false });
    return handle;
};

export const readSpreadsheet = async (handle: FileSystemFileHandle): Promise<ContactRecord[]> => {
    const file = await handle.getFile();
    return file.size > 0 ? parseWorkbook(await file.arrayBuffer()) : [];
};

export const writeSpreadsheet = async (handle: FileSystemFileHandle, records: ContactRecord[]) => {
    const buffer = await buildWorkbookInBackground(records);
    const writable = await handle.createWritable();
    await writable.write(buffer);
    await writable.close();
};

const downloadBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

const downloadBuffer = (buffer: ArrayBuffer, fileName: string) =>
    downloadBlob(new Blob([buffer], { type: XLSX_MIME }), fileName);

const UTF8_BOM = '﻿';

export const downloadCsv = (csv: string, fileName: string) =>
    downloadBlob(new Blob([UTF8_BOM, csv], { type: 'text/csv;charset=utf-8' }), fileName);

export const downloadSpreadsheet = async (records: ContactRecord[]) =>
    downloadBuffer(await buildWorkbookInBackground(records), 'clientes-venngo.xlsx');

export const downloadTemplate = async () =>
    downloadBuffer(await buildTemplateBuffer(), 'modelo-importacao-clientes.xlsx');

export const downloadForwarded = async (records: ContactRecord[]) =>
    downloadBuffer(
        await buildForwardedBuffer(records),
        `encaminhados-especialista-${toInputDate(new Date())}.xlsx`,
    );

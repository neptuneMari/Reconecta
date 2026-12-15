import type { Cliente } from '../../types/cliente';
import { buildWorkbookInBackground } from './buildInBackground';
import { parseWorkbook } from './planilhaControle';
import { toInputDate } from '../../utils/relatorios';
import { XLSX_MIME } from './excel';
import { buildForwardedBuffer } from './planilhaEncaminhados';
import { buildTemplateBuffer } from './importacao';
import { buildRelatorioExcel, relatorioExcelFileName, type DadosRelatorioExcel } from './relatorioExcel';

const EXCEL_TYPES: FilePickerAcceptType[] = [
    { description: 'Planilha do Excel', accept: { [XLSX_MIME]: ['.xlsx'] } },
];

export const supportsFileSystemAccess = (): boolean =>
    typeof window !== 'undefined' && 'showSaveFilePicker' in window;

export const pickNovaPlanilha = (): Promise<FileSystemFileHandle> =>
    window.showSaveFilePicker({ suggestedName: 'clientes-reconecta.xlsx', types: EXCEL_TYPES });

export const pickPlanilhaExistente = async (): Promise<FileSystemFileHandle> => {
    const [handle] = await window.showOpenFilePicker({ types: EXCEL_TYPES, multiple: false });
    return handle;
};

export const readPlanilha = async (handle: FileSystemFileHandle): Promise<Cliente[]> => {
    const file = await handle.getFile();
    return file.size > 0 ? parseWorkbook(await file.arrayBuffer()) : [];
};

export const writePlanilha = async (handle: FileSystemFileHandle, clientes: Cliente[]) => {
    const buffer = await buildWorkbookInBackground(clientes);
    const writable = await handle.createWritable();
    await writable.write(buffer);
    await writable.close();
};

export const downloadBlob = (blob: Blob, fileName: string) => {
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

export const downloadPlanilha = async (clientes: Cliente[]) =>
    downloadBuffer(await buildWorkbookInBackground(clientes), 'clientes-reconecta.xlsx');

export const downloadTemplate = async () =>
    downloadBuffer(await buildTemplateBuffer(), 'modelo-importacao-clientes.xlsx');

export const downloadRelatorio = async (dados: DadosRelatorioExcel) =>
    downloadBuffer(await buildRelatorioExcel(dados), relatorioExcelFileName(dados.range));

export const downloadForwarded = async (clientes: Cliente[]) =>
    downloadBuffer(
        await buildForwardedBuffer(clientes),
        `encaminhados-especialista-${toInputDate(new Date())}.xlsx`,
    );

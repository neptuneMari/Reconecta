import { useCallback } from 'react';
import { useStoredState } from './useStoredState';

const STORAGE_KEY = 'venngo-contatos:importacoes';

export interface ImportLog {
    id: string;
    date: string;
    fileName: string;
    totalRows: number;
    imported: number;
    duplicates: number;
    errors: number;
}

const parseLogs = (saved: string | null): ImportLog[] => (saved ? (JSON.parse(saved) as ImportLog[]) : []);

export const useImportHistory = () => {
    const [logs, setLogs] = useStoredState(STORAGE_KEY, parseLogs);

    const addLog = useCallback(
        (log: Omit<ImportLog, 'id' | 'date'>) => {
            setLogs((current) => [
                { ...log, id: crypto.randomUUID(), date: new Date().toISOString() },
                ...current,
            ]);
        },
        [setLogs],
    );

    const clearLogs = useCallback(() => setLogs([]), [setLogs]);

    return { logs, addLog, clearLogs };
};

import { useCallback } from 'react';
import { storageKey } from '../services/storageNames';
import { useStoredState } from './useStoredState';

const STORAGE_KEY = storageKey('importacoes');

export interface RegistroImportacao {
    id: string;
    date: string;
    fileName: string;
    totalRows: number;
    imported: number;
    duplicates: number;
    errors: number;
}

const parseLogs = (saved: string | null): RegistroImportacao[] =>
    saved ? (JSON.parse(saved) as RegistroImportacao[]) : [];

export const useHistoricoImportacoes = () => {
    const [logs, setLogs] = useStoredState(STORAGE_KEY, parseLogs);

    const addLog = useCallback(
        (log: Omit<RegistroImportacao, 'id' | 'date'>) => {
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

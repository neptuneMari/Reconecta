import { useCallback, useMemo } from 'react';
import { useStoredState } from './useStoredState';
import { OPT_OUT_REASON } from '../config';
import { reportStorageWrite } from '../services/storageHealth';
import type { ClientResponse, ContactAttempt, ContactRecord } from '../types/contact';
import {
    applyAttempt,
    applyImport,
    applyUpdate,
    createEvent,
    FORWARDED,
    mergeRecordVersions,
    normalizeRecords,
    type ImportRow,
} from '../utils/records';

const STORAGE_KEY = 'venngo-contatos:registros';
const DELETED_KEY = 'venngo-contatos:registros:excluidos';

const parseRecords = (saved: string | null): ContactRecord[] =>
    saved ? normalizeRecords(JSON.parse(saved)) : [];

const readDeletedPhones = (): Record<string, string> => {
    try {
        return JSON.parse(localStorage.getItem(DELETED_KEY) ?? '{}') as Record<string, string>;
    } catch {
        return {};
    }
};

const writeDeletedPhones = (deleted: Record<string, string>) => {
    try {
        localStorage.setItem(DELETED_KEY, JSON.stringify(deleted));
        reportStorageWrite(DELETED_KEY, true);
    } catch {
        reportStorageWrite(DELETED_KEY, false);
    }
};

const markDeleted = (phones: string[]) => {
    const deleted = readDeletedPhones();
    const date = new Date().toISOString();
    phones.forEach((phone) => (deleted[phone] = date));
    writeDeletedPhones(deleted);
};

const clearDeleted = (phones: string[]) => {
    const deleted = readDeletedPhones();
    phones.forEach((phone) => delete deleted[phone]);
    writeDeletedPhones(deleted);
};

const mergeAcrossTabs = (current: ContactRecord[], incoming: ContactRecord[]): ContactRecord[] => {
    const merged = new Map<string, ContactRecord>();

    [...current, ...incoming].forEach((record) => {
        const existing = merged.get(record.phone);
        merged.set(record.phone, existing ? mergeRecordVersions(existing, record) : record);
    });

    const deleted = readDeletedPhones();
    return normalizeRecords(
        [...merged.values()].filter(
            (record) =>
                !deleted[record.phone] || Date.parse(deleted[record.phone]) < Date.parse(record.updatedAt),
        ),
    );
};

export type ClientEdit = Partial<
    Pick<
        ContactRecord,
        'name' | 'phone' | 'email' | 'notes' | 'tags' | 'preferredChannel' | 'nextFollowUpAt' | 'responsible'
    >
>;

export const useContactRecords = () => {
    const [records, setRecords] = useStoredState(STORAGE_KEY, parseRecords, mergeAcrossTabs);

    const actions = useMemo(
        () => ({
            registerAttempt: (attempt: ContactAttempt) => {
                clearDeleted([attempt.phone]);
                setRecords((current) => applyAttempt(current, attempt));
            },

            importClients: (rows: ImportRow[], fileName: string) => {
                clearDeleted(rows.map(({ phone }) => phone));
                setRecords((current) => applyImport(current, rows, fileName));
            },

            setResponse: (id: string, response: ClientResponse, specialist?: string) => {
                const name = response === FORWARDED ? specialist?.trim() : undefined;
                setRecords((current) =>
                    applyUpdate(
                        current,
                        id,
                        {
                            response,
                            ...(name && { specialist: name }),
                            ...(response !== 'Aguardando resposta' && { nextFollowUpAt: undefined }),
                        },
                        createEvent(
                            'resposta',
                            `Resposta registrada: ${response}${name ? ` (${name})` : ''}`,
                        ),
                    ),
                );
            },

            editClient: (id: string, changes: ClientEdit) =>
                setRecords((current) =>
                    applyUpdate(
                        current,
                        id,
                        changes,
                        createEvent(
                            'edicao',
                            'nextFollowUpAt' in changes
                                ? changes.nextFollowUpAt
                                    ? `Retorno agendado para ${new Date(changes.nextFollowUpAt).toLocaleDateString('pt-BR')}`
                                    : 'Agendamento de retorno removido'
                                : 'notes' in changes
                                  ? 'Observação atualizada'
                                  : 'Dados do cliente editados',
                        ),
                    ),
                ),

            optOut: (id: string) =>
                setRecords((current) =>
                    applyUpdate(
                        current,
                        id,
                        {
                            status: 'Não deseja contato',
                            failureReason: OPT_OUT_REASON,
                            nextFollowUpAt: undefined,
                        },
                        createEvent('bloqueio', 'Cliente pediu para não ser contatado'),
                    ),
                ),

            deleteClient: (id: string) => {
                const record = records.find((item) => item.id === id);
                if (record) markDeleted([record.phone]);
                setRecords((current) => current.filter((item) => item.id !== id));
            },

            restoreClient: (record: ContactRecord) => {
                clearDeleted([record.phone]);
                setRecords((current) =>
                    current.some(({ id, phone }) => id === record.id || phone === record.phone)
                        ? current
                        : [...current, record],
                );
            },

            mergeRecords: (incoming: ContactRecord[]) =>
                setRecords((current) => {
                    const known = new Set(current.map(({ phone }) => phone));
                    return normalizeRecords([
                        ...current,
                        ...incoming.filter(({ phone }) => !known.has(phone)),
                    ]);
                }),

            clearRecords: () => {
                markDeleted(records.map(({ phone }) => phone));
                setRecords([]);
            },
        }),
        [records, setRecords],
    );

    const findByPhone = useCallback(
        (phone: string): ContactRecord | undefined => records.find((record) => record.phone === phone),
        [records],
    );

    const isOptedOut = useCallback(
        (phone: string): boolean => findByPhone(phone)?.status === 'Não deseja contato',
        [findByPhone],
    );

    return { records, ...actions, findByPhone, isOptedOut };
};

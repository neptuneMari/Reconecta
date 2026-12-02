import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useMemo } from 'react';
import { OPT_OUT_REASON } from '../config';
import { database } from '../services/database';
import { reportStorageWrite } from '../services/storageHealth';
import type { ClientResponse, ContactAttempt, ContactEvent, ContactRecord } from '../types/contact';
import {
    applyAttempt,
    applyImport,
    applyUpdate,
    createEvent,
    FORWARDED,
    normalizeRecords,
    type ImportRow,
} from '../utils/records';

const STORAGE_KEY = 'indexeddb:contacts';
const READ_KEY = 'indexeddb:contacts:leitura';
const NO_RECORDS: ContactRecord[] = [];

const loadRecords = async (): Promise<ContactRecord[] | null> => {
    try {
        const records = await database.contacts.orderBy('createdAt').toArray();
        reportStorageWrite(READ_KEY, true);
        return records;
    } catch (error) {
        console.error('Não foi possível ler os clientes do banco do navegador.', error);
        reportStorageWrite(READ_KEY, false);
        return null;
    }
};

export type ClientEdit = Partial<
    Pick<
        ContactRecord,
        'name' | 'phone' | 'email' | 'notes' | 'tags' | 'preferredChannel' | 'nextFollowUpAt' | 'responsible'
    >
>;

const save = async (task: () => Promise<unknown>): Promise<void> => {
    try {
        await database.transaction('rw', database.contacts, task);
        reportStorageWrite(STORAGE_KEY, true);
    } catch (error) {
        console.error('Não foi possível salvar no banco do navegador.', error);
        reportStorageWrite(STORAGE_KEY, false);
    }
};

const findByPhones = (phones: string[]): Promise<ContactRecord[]> =>
    database.contacts.where('phone').anyOf(phones).toArray();

const updateRecord = (id: string, changes: Partial<ContactRecord>, event?: ContactEvent) =>
    save(async () => {
        const record = await database.contacts.get(id);
        if (!record) return;

        const [updated] = applyUpdate([record], id, changes, event);
        await database.contacts.put(updated);
    });

const uniqueByPhone = (records: ContactRecord[]): ContactRecord[] => {
    const seen = new Set<string>();
    return records.filter(({ phone }) => !seen.has(phone) && Boolean(seen.add(phone)));
};

export const useContactRecords = () => {
    const loadedRecords = useLiveQuery(loadRecords);
    const records = loadedRecords ?? NO_RECORDS;
    const isLoaded = Array.isArray(loadedRecords);

    const actions = useMemo(
        () => ({
            registerAttempt: (attempt: ContactAttempt) =>
                save(async () => {
                    const existing = await findByPhones([attempt.phone]);
                    await database.contacts.bulkPut(applyAttempt(existing, attempt));
                }),

            importClients: (rows: ImportRow[], fileName: string) =>
                save(async () => {
                    const existing = await findByPhones(rows.map(({ phone }) => phone));
                    const created = applyImport(existing, rows, fileName).slice(existing.length);
                    await database.contacts.bulkAdd(uniqueByPhone(created));
                }),

            setResponse: (id: string, response: ClientResponse, specialist?: string) => {
                const name = response === FORWARDED ? specialist?.trim() : undefined;
                return updateRecord(
                    id,
                    {
                        response,
                        ...(name && { specialist: name }),
                        ...(response !== 'Aguardando resposta' && { nextFollowUpAt: undefined }),
                    },
                    createEvent('resposta', `Resposta registrada: ${response}${name ? ` (${name})` : ''}`),
                );
            },

            editClient: (id: string, changes: ClientEdit) =>
                updateRecord(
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

            optOut: (id: string) =>
                updateRecord(
                    id,
                    {
                        status: 'Não deseja contato',
                        failureReason: OPT_OUT_REASON,
                        nextFollowUpAt: undefined,
                    },
                    createEvent('bloqueio', 'Cliente pediu para não ser contatado'),
                ),

            deleteClient: (id: string) => save(() => database.contacts.delete(id)),

            restoreClient: (record: ContactRecord) =>
                save(async () => {
                    const conflicts =
                        (await database.contacts.get(record.id)) ??
                        (await database.contacts.get({ phone: record.phone }));
                    if (!conflicts) await database.contacts.add(record);
                }),

            mergeRecords: (incoming: ContactRecord[]) =>
                save(async () => {
                    const knownPhones = new Set(await database.contacts.orderBy('phone').keys());
                    const knownIds = new Set(await database.contacts.toCollection().primaryKeys());
                    const missing = normalizeRecords(incoming).filter(
                        ({ id, phone }) => !knownPhones.has(phone) && !knownIds.has(id),
                    );
                    await database.contacts.bulkAdd(missing);
                }),

            clearRecords: () => save(() => database.contacts.clear()),
        }),
        [],
    );

    const findByPhone = useCallback(
        (phone: string): ContactRecord | undefined => records.find((record) => record.phone === phone),
        [records],
    );

    const isOptedOut = useCallback(
        (phone: string): boolean => findByPhone(phone)?.status === 'Não deseja contato',
        [findByPhone],
    );

    return { records, isLoaded, ...actions, findByPhone, isOptedOut };
};

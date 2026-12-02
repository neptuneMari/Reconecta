import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useMemo } from 'react';
import { OPT_OUT_REASON } from '../config';
import { database } from '../services/database';
import { READ_FAILURE_SUFFIX, reportStorageWrite } from '../services/storageHealth';
import type { ClientResponse, ContactAttempt, ContactEvent, ContactRecord } from '../types/contact';
import {
    applyAttempt,
    applyImport,
    applyUpdate,
    createEvent,
    FORWARDED,
    getContactKey,
    hasEmail,
    normalizeRecords,
    type ImportRow,
} from '../utils/records';

const STORAGE_KEY = 'indexeddb:contacts';
const READ_KEY = `indexeddb:contacts${READ_FAILURE_SUFFIX}`;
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

const save = async (task: () => Promise<unknown>): Promise<boolean> => {
    try {
        await database.transaction('rw', database.contacts, task);
        reportStorageWrite(STORAGE_KEY, true);
        return true;
    } catch (error) {
        console.error('Não foi possível salvar no banco do navegador.', error);
        reportStorageWrite(STORAGE_KEY, false);
        return false;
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

const findByEmails = (email: string): Promise<ContactRecord[]> =>
    database.contacts.where('email').equalsIgnoreCase(email.trim()).toArray();

const findAttemptTargets = ({ phone, email }: ContactAttempt): Promise<ContactRecord[]> =>
    phone ? findByPhones([phone]) : email ? findByEmails(email) : Promise.resolve([]);

const uniqueByKey = (records: ContactRecord[]): ContactRecord[] => {
    const seen = new Set<string>();
    return records.filter((record) => {
        const key = getContactKey(record) ?? record.id;
        return !seen.has(key) && Boolean(seen.add(key));
    });
};

export const useContactRecords = () => {
    const loadedRecords = useLiveQuery(loadRecords);
    const records = loadedRecords ?? NO_RECORDS;
    const isLoaded = Array.isArray(loadedRecords);

    const actions = useMemo(
        () => ({
            registerAttempt: (attempt: ContactAttempt) =>
                save(async () => {
                    const existing = await findAttemptTargets(attempt);
                    await database.contacts.bulkPut(applyAttempt(existing, attempt));
                }),

            importClients: (rows: ImportRow[], fileName: string) =>
                save(async () => {
                    const phones = rows.flatMap(({ phone }) => (phone ? [phone] : []));
                    const emails = rows.flatMap(({ phone, email }) =>
                        !phone && email ? [email.trim()] : [],
                    );
                    const byPhone = await findByPhones(phones);
                    const byEmail = emails.length
                        ? await database.contacts.where('email').anyOfIgnoreCase(emails).toArray()
                        : [];
                    const existing = [...new Map([...byPhone, ...byEmail].map((r) => [r.id, r])).values()];
                    const created = applyImport(existing, rows, fileName).slice(existing.length);
                    await database.contacts.bulkAdd(uniqueByKey(created));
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
                        (record.phone
                            ? await database.contacts.get({ phone: record.phone })
                            : (await findByEmails(record.email ?? '')).find((item) => !item.phone));
                    if (!conflicts) await database.contacts.add(record);
                }),

            mergeRecords: (incoming: ContactRecord[]) =>
                save(async () => {
                    const known = await database.contacts.toArray();
                    const knownKeys = new Set(known.map((record) => getContactKey(record)));
                    const knownIds = new Set(known.map(({ id }) => id));
                    const missing = normalizeRecords(incoming).filter(
                        (record) => !knownKeys.has(getContactKey(record)) && !knownIds.has(record.id),
                    );
                    await database.contacts.bulkAdd(missing);
                }),

            undoAttempt: (attempt: ContactAttempt, previous?: ContactRecord) =>
                save(async () => {
                    if (previous) {
                        await database.contacts.put(previous);
                        return;
                    }
                    const [created] = await findAttemptTargets(attempt);
                    if (created) await database.contacts.delete(created.id);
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

    const findByEmail = useCallback(
        (email: string): ContactRecord | undefined => records.find((record) => hasEmail(record, email)),
        [records],
    );

    const isEmailOptedOut = useCallback(
        (email: string): boolean =>
            records.some((record) => hasEmail(record, email) && record.status === 'Não deseja contato'),
        [records],
    );

    return { records, isLoaded, ...actions, findByPhone, isOptedOut, findByEmail, isEmailOptedOut };
};

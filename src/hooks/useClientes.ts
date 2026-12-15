import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useMemo } from 'react';
import { OPT_OUT_REASON } from '../config';
import { database } from '../services/database';
import { READ_FAILURE_SUFFIX, reportStorageWrite } from '../services/storageHealth';
import type { Agendamento } from '../types/cliente';
import { camposDoAgendamento, descreverAgendamento, SEM_AGENDAMENTO } from '../utils/agenda';
import type {
    RespostaCliente,
    ResultadoLigacao,
    TentativaContato,
    EventoCliente,
    Cliente,
} from '../types/cliente';
import { juntarClientes } from '../utils/duplicados';
import { descreverLigacao } from '../utils/ligacoes';
import {
    applyTentativa,
    applyImportacao,
    applyUpdate,
    statusAoDesbloquear,
    createEvent,
    ENCAMINHADO,
    getChaveContato,
    hasEmail,
    normalizeClientes,
    type LinhaImportacao,
} from '../utils/clientes';

const STORAGE_KEY = 'indexeddb:contacts';
const READ_KEY = `indexeddb:contacts${READ_FAILURE_SUFFIX}`;
const NO_RECORDS: Cliente[] = [];

const loadClientes = async (): Promise<Cliente[] | null> => {
    try {
        const clientes = await database.contacts.orderBy('createdAt').toArray();
        reportStorageWrite(READ_KEY, true);
        return clientes;
    } catch (error) {
        console.error('Não foi possível ler os clientes do banco do navegador.', error);
        reportStorageWrite(READ_KEY, false);
        return null;
    }
};

export type EdicaoCliente = Partial<
    Pick<
        Cliente,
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

const findByPhones = (phones: string[]): Promise<Cliente[]> =>
    database.contacts.where('phone').anyOf(phones).toArray();

const updateCliente = (id: string, changes: Partial<Cliente>, event?: EventoCliente) =>
    save(async () => {
        const cliente = await database.contacts.get(id);
        if (!cliente) return;

        const [updated] = applyUpdate([cliente], id, changes, event);
        await database.contacts.put(updated);
    });

const findByEmails = (email: string): Promise<Cliente[]> =>
    database.contacts.where('email').equalsIgnoreCase(email.trim()).toArray();

const findAttemptTargets = ({ phone, email }: TentativaContato): Promise<Cliente[]> =>
    phone ? findByPhones([phone]) : email ? findByEmails(email) : Promise.resolve([]);

const uniqueByKey = (clientes: Cliente[]): Cliente[] => {
    const seen = new Set<string>();
    return clientes.filter((cliente) => {
        const key = getChaveContato(cliente) ?? cliente.id;
        return !seen.has(key) && Boolean(seen.add(key));
    });
};

export const useClientes = () => {
    const clientesCarregados = useLiveQuery(loadClientes);
    const clientes = clientesCarregados ?? NO_RECORDS;
    const isLoaded = Array.isArray(clientesCarregados);

    const actions = useMemo(
        () => ({
            registerAttempt: (attempt: TentativaContato) =>
                save(async () => {
                    const existing = await findAttemptTargets(attempt);
                    await database.contacts.bulkPut(applyTentativa(existing, attempt));
                }),

            importClientes: (rows: LinhaImportacao[], fileName: string) =>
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
                    const created = applyImportacao(existing, rows, fileName).slice(existing.length);
                    await database.contacts.bulkAdd(uniqueByKey(created));
                }),

            setResponse: (id: string, response: RespostaCliente, specialist?: string) => {
                const name = response === ENCAMINHADO ? specialist?.trim() : undefined;
                return updateCliente(
                    id,
                    {
                        response,
                        ...(name && { specialist: name }),
                        ...(response === 'Não interessado' && SEM_AGENDAMENTO),
                    },
                    createEvent('resposta', `Resposta registrada: ${response}${name ? ` (${name})` : ''}`),
                );
            },

            agendarRetorno: (id: string, agendamento?: Agendamento) =>
                updateCliente(
                    id,
                    agendamento ? camposDoAgendamento(agendamento) : SEM_AGENDAMENTO,
                    createEvent(
                        'edicao',
                        agendamento
                            ? `Retorno agendado para ${descreverAgendamento(agendamento)}`
                            : 'Retorno cancelado',
                    ),
                ),

            confirmarRetorno: (id: string, confirmado: boolean) =>
                updateCliente(
                    id,
                    { followUpConfirmado: confirmado || undefined },
                    createEvent(
                        'edicao',
                        confirmado ? 'Cliente confirmou o retorno' : 'Confirmação do retorno desfeita',
                    ),
                ),

            registerCall: (id: string, resultado: ResultadoLigacao) =>
                updateCliente(
                    id,
                    resultado === 'Atendeu' ? SEM_AGENDAMENTO : {},
                    createEvent('ligacao', descreverLigacao(resultado)),
                ),

            editCliente: (id: string, changes: EdicaoCliente) =>
                updateCliente(
                    id,
                    changes,
                    createEvent(
                        'edicao',
                        'nextFollowUpAt' in changes
                            ? changes.nextFollowUpAt
                                ? `Retorno agendado para ${new Date(changes.nextFollowUpAt).toLocaleDateString('pt-BR')}`
                                : 'Retorno cancelado'
                            : 'notes' in changes
                              ? 'Observação atualizada'
                              : 'Dados do cliente editados',
                    ),
                ),

            optOut: (id: string) =>
                updateCliente(
                    id,
                    {
                        status: 'Não deseja contato',
                        failureReason: OPT_OUT_REASON,
                        nextFollowUpAt: undefined,
                    },
                    createEvent('bloqueio', 'Cliente pediu para não ser contatado'),
                ),

            optIn: (id: string) =>
                save(async () => {
                    const cliente = await database.contacts.get(id);
                    if (!cliente || cliente.status !== 'Não deseja contato') return;
                    const [updated] = applyUpdate(
                        [cliente],
                        id,
                        { status: statusAoDesbloquear(cliente), failureReason: undefined },
                        createEvent('edicao', 'Contato desbloqueado: pode receber mensagens de novo'),
                    );
                    await database.contacts.put(updated);
                }),

            disqualify: (id: string) =>
                updateCliente(
                    id,
                    { status: 'Lead não qualificado', nextFollowUpAt: undefined },
                    createEvent('edicao', 'Marcado como lead não qualificado'),
                ),

            deleteCliente: (id: string) => save(() => database.contacts.delete(id)),

            juntar: (principal: Cliente, outros: Cliente[]) =>
                save(async () => {
                    await database.contacts.bulkDelete(outros.map(({ id }) => id));
                    await database.contacts.put(juntarClientes(principal, outros));
                }),

            restoreCliente: (cliente: Cliente) =>
                save(async () => {
                    const conflicts =
                        (await database.contacts.get(cliente.id)) ??
                        (cliente.phone
                            ? await database.contacts.get({ phone: cliente.phone })
                            : (await findByEmails(cliente.email ?? '')).find((item) => !item.phone));
                    if (!conflicts) await database.contacts.add(cliente);
                }),

            mergeClientes: (incoming: Cliente[]) =>
                save(async () => {
                    const known = await database.contacts.toArray();
                    const knownKeys = new Set(known.map((cliente) => getChaveContato(cliente)));
                    const knownIds = new Set(known.map(({ id }) => id));
                    const missing = normalizeClientes(incoming).filter(
                        (cliente) => !knownKeys.has(getChaveContato(cliente)) && !knownIds.has(cliente.id),
                    );
                    await database.contacts.bulkAdd(missing);
                }),

            undoAttempt: (attempt: TentativaContato, previous?: Cliente) =>
                save(async () => {
                    if (previous) {
                        await database.contacts.put(previous);
                        return;
                    }
                    const [created] = await findAttemptTargets(attempt);
                    if (created) await database.contacts.delete(created.id);
                }),

            clearClientes: () => save(() => database.contacts.clear()),
        }),
        [],
    );

    const findByPhone = useCallback(
        (phone: string): Cliente | undefined => clientes.find((cliente) => cliente.phone === phone),
        [clientes],
    );

    const isOptedOut = useCallback(
        (phone: string): boolean => findByPhone(phone)?.status === 'Não deseja contato',
        [findByPhone],
    );

    const findByEmail = useCallback(
        (email: string): Cliente | undefined => clientes.find((cliente) => hasEmail(cliente, email)),
        [clientes],
    );

    const isEmailOptedOut = useCallback(
        (email: string): boolean =>
            clientes.some((cliente) => hasEmail(cliente, email) && cliente.status === 'Não deseja contato'),
        [clientes],
    );

    return { clientes, isLoaded, ...actions, findByPhone, isOptedOut, findByEmail, isEmailOptedOut };
};

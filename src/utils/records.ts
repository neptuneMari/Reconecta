import type {
    ClientResponse,
    ContactAttempt,
    ContactEvent,
    ContactEventType,
    ContactRecord,
} from '../types/contact';
import { CLIENT_RESPONSES, CONTACT_STATUSES } from '../types/contact';
import { normalizeStoredPhone } from './phone';

export const createEvent = (
    type: ContactEventType,
    description: string,
    date: string = new Date().toISOString(),
): ContactEvent => ({ id: crypto.randomUUID(), date, type, description });

const isProposalStatus = (status: ContactRecord['status']): boolean =>
    status === 'WhatsApp enviado' || status === 'E-mail enviado';

const describeAttempt = ({
    status,
    email,
    failureReason,
    messageCategory,
    proposalTemplateName,
}: ContactAttempt): [ContactEventType, string] => {
    if (status === 'WhatsApp enviado')
        return [
            'whatsapp',
            `Proposta enviada pelo WhatsApp${messageCategory === 'Retorno' ? ' (retorno)' : ''}`,
        ];
    if (status === 'E-mail enviado')
        return [
            'email',
            `Proposta enviada por e-mail${email ? ` para ${email}` : ''}${proposalTemplateName ? ` · modelo: ${proposalTemplateName}` : ''}`,
        ];
    if (status === 'Não deseja contato') return ['bloqueio', 'Cliente pediu para não ser contatado'];
    return ['sem-contato', `Sem envio: ${failureReason ?? 'motivo não informado'}`];
};

export const applyAttempt = (
    records: ContactRecord[],
    attempt: ContactAttempt,
    now: string = new Date().toISOString(),
): ContactRecord[] => {
    const existing = records.find(({ phone }) => phone === attempt.phone);
    const [type, description] = describeAttempt(attempt);
    const event = {
        ...createEvent(type, description, now),
        ...(attempt.message && { message: attempt.message }),
        ...(attempt.messageCategory && { messageCategory: attempt.messageCategory }),
        ...(attempt.proposalTemplateName && { proposalTemplateName: attempt.proposalTemplateName }),
    };
    const response: ClientResponse | undefined = isProposalStatus(attempt.status)
        ? existing?.response && existing.response !== 'Aguardando resposta'
            ? existing.response
            : 'Aguardando resposta'
        : existing?.response;

    if (!existing) {
        const record: ContactRecord = {
            ...attempt,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
            response,
            history: [createEvent('cadastro', 'Cliente cadastrado', now), event],
        };
        return [...records, record];
    }

    return records.map((record) =>
        record.id === existing.id
            ? {
                  ...record,
                  ...attempt,
                  email: attempt.email ?? record.email,
                  response,
                  ...(isProposalStatus(attempt.status) && { nextFollowUpAt: undefined }),
                  updatedAt: now,
                  history: [...record.history, event],
              }
            : record,
    );
};

export interface ImportRow {
    name: string;
    phone: string;
    email?: string;
}

export const applyImport = (
    records: ContactRecord[],
    rows: ImportRow[],
    fileName: string,
    now: string = new Date().toISOString(),
): ContactRecord[] => {
    const known = new Set(records.map(({ phone }) => phone));

    const created: ContactRecord[] = rows
        .filter(({ phone }) => !known.has(phone))
        .map((row) => ({
            ...row,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
            hasWhatsApp: false,
            channel: 'Nenhum',
            status: 'Pendente',
            message: '',
            history: [createEvent('importacao', `Importado da planilha ${fileName}`, now)],
        }));

    return [...records, ...created];
};

export const applyUpdate = (
    records: ContactRecord[],
    id: string,
    changes: Partial<ContactRecord>,
    event?: ContactEvent,
    now: string = new Date().toISOString(),
): ContactRecord[] =>
    records.map((record) =>
        record.id === id
            ? {
                  ...record,
                  ...changes,
                  updatedAt: now,
                  history: event ? [...record.history, event] : record.history,
              }
            : record,
    );

export const mergeRecordVersions = (left: ContactRecord, right: ContactRecord): ContactRecord => {
    const leftSerialized = JSON.stringify(left);
    const rightSerialized = JSON.stringify(right);
    const preferred =
        right.updatedAt > left.updatedAt ||
        (right.updatedAt === left.updatedAt && rightSerialized > leftSerialized)
            ? right
            : left;
    const history = new Map([...left.history, ...right.history].map((event) => [event.id, event]));

    return {
        ...preferred,
        createdAt: left.createdAt < right.createdAt ? left.createdAt : right.createdAt,
        history: [...history.values()].sort((a, b) => a.date.localeCompare(b.date)),
    };
};

const RENAMED_RESPONSES: Record<string, ClientResponse> = {
    Respondeu: 'Interessado',
    'Fechou contrato': 'Encaminhado ao especialista',
};

const migrateResponse = (response?: string): ClientResponse | undefined => {
    if (!response) return undefined;
    if (RENAMED_RESPONSES[response]) return RENAMED_RESPONSES[response];
    return (CLIENT_RESPONSES as readonly string[]).includes(response)
        ? (response as ClientResponse)
        : undefined;
};

const normalizeStatus = (status: unknown): ContactRecord['status'] =>
    typeof status === 'string' && (CONTACT_STATUSES as readonly string[]).includes(status)
        ? (status as ContactRecord['status'])
        : 'Sem contato';

const normalizeChannel = (channel: unknown): ContactRecord['channel'] =>
    channel === 'WhatsApp' || channel === 'E-mail' || channel === 'Nenhum' ? channel : 'Nenhum';

const normalizePreferredChannel = (channel: unknown): ContactRecord['preferredChannel'] =>
    channel === 'WhatsApp' || channel === 'E-mail' ? channel : undefined;

const EVENT_TYPES: readonly ContactEventType[] = [
    'cadastro',
    'importacao',
    'whatsapp',
    'email',
    'sem-contato',
    'resposta',
    'edicao',
    'bloqueio',
];

const normalizeEvent = (event: unknown): ContactEvent | null => {
    if (typeof event !== 'object' || event === null || Array.isArray(event)) return null;
    const data = event as Record<string, unknown>;
    if (
        typeof data.id !== 'string' ||
        typeof data.date !== 'string' ||
        typeof data.description !== 'string' ||
        typeof data.type !== 'string' ||
        !EVENT_TYPES.includes(data.type as ContactEventType)
    ) {
        return null;
    }

    return {
        id: data.id,
        date: data.date,
        type: data.type as ContactEventType,
        description: data.description,
        message: typeof data.message === 'string' ? data.message : undefined,
        messageCategory:
            data.messageCategory === 'Primeiro contato' ||
            data.messageCategory === 'Retorno' ||
            data.messageCategory === 'Proposta por e-mail'
                ? data.messageCategory
                : undefined,
        proposalTemplateName:
            typeof data.proposalTemplateName === 'string' ? data.proposalTemplateName : undefined,
    };
};

const normalizeHistory = (history: unknown): ContactEvent[] =>
    Array.isArray(history)
        ? history.map(normalizeEvent).filter((event): event is ContactEvent => event !== null)
        : [];

const normalizeOne = (raw: unknown): ContactRecord | null => {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
    const data = raw as Record<string, unknown>;
    const phone = typeof data.phone === 'string' ? normalizeStoredPhone(data.phone) : null;
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (!phone || !name) return null;

    const createdAt = typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString();
    const status = normalizeStatus(data.status);

    const record: ContactRecord = {
        id: typeof data.id === 'string' ? data.id : crypto.randomUUID(),
        createdAt,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : createdAt,
        name,
        phone,
        hasWhatsApp: data.hasWhatsApp === true,
        email: typeof data.email === 'string' && data.email ? data.email : undefined,
        channel: normalizeChannel(data.channel),
        status,
        failureReason:
            typeof data.failureReason === 'string' && data.failureReason ? data.failureReason : undefined,
        response:
            migrateResponse(typeof data.response === 'string' ? data.response : undefined) ??
            (isProposalStatus(status) ? 'Aguardando resposta' : undefined),
        specialist: typeof data.specialist === 'string' && data.specialist ? data.specialist : undefined,
        responsible: typeof data.responsible === 'string' && data.responsible ? data.responsible : undefined,
        notes: typeof data.notes === 'string' && data.notes ? data.notes : undefined,
        tags: Array.isArray(data.tags)
            ? data.tags.filter((tag): tag is string => typeof tag === 'string')
            : [],
        preferredChannel: normalizePreferredChannel(data.preferredChannel),
        nextFollowUpAt: typeof data.nextFollowUpAt === 'string' ? data.nextFollowUpAt : undefined,
        message: typeof data.message === 'string' ? data.message : '',
        history: normalizeHistory(data.history),
    };

    if (record.history.length === 0) {
        const [type, description] = describeAttempt(record);
        record.history =
            status === 'Pendente'
                ? [createEvent('importacao', 'Importado de planilha', createdAt)]
                : [
                      createEvent('cadastro', 'Cliente cadastrado', createdAt),
                      createEvent(type, description, createdAt),
                  ];
    }

    return record;
};

export const normalizeRecords = (raw: unknown): ContactRecord[] => {
    if (!Array.isArray(raw)) return [];

    const byPhone = new Map<string, ContactRecord>();

    raw.map((item) => normalizeOne(item))
        .filter((record): record is ContactRecord => record !== null)
        .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
        .forEach((record) => {
            const previous = byPhone.get(record.phone);

            byPhone.set(
                record.phone,
                previous
                    ? {
                          ...record,
                          id: previous.id,
                          createdAt: previous.createdAt,
                          email: record.email ?? previous.email,
                          notes: record.notes ?? previous.notes,
                          history: [
                              ...previous.history,
                              ...record.history.filter(({ type }) => type !== 'cadastro'),
                          ],
                      }
                    : record,
            );
        });

    return [...byPhone.values()];
};

export const FORWARDED: ClientResponse = 'Encaminhado ao especialista';

export const getForwardedDate = ({ history }: ContactRecord): string | undefined =>
    history.findLast(({ type, description }) => type === 'resposta' && description.includes(FORWARDED))?.date;

export const getForwarded = (records: ContactRecord[]): ContactRecord[] =>
    records
        .filter(({ response }) => response === FORWARDED)
        .toSorted((a, b) => (getForwardedDate(b) ?? '').localeCompare(getForwardedDate(a) ?? ''));

export const sortByRecent = (records: ContactRecord[]): ContactRecord[] =>
    records.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const getPendingQueue = (
    records: ContactRecord[],
    skippedIds: ReadonlySet<string> = new Set(),
): ContactRecord[] =>
    records
        .filter(({ id, status }) => status === 'Pendente' && !skippedIds.has(id))
        .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt));

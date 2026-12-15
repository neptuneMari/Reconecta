import type {
    Cliente,
    EventoCliente,
    RegistroAgendamento,
    RespostaCliente,
    StatusContato,
    TentativaContato,
    TipoEvento,
} from '../types/cliente';
import {
    CANAIS_RETORNO,
    CONTATO_DEPOIS,
    RESPOSTAS_CLIENTE,
    STATUS_CONTATO,
    clienteRespondeu,
} from '../types/cliente';
import { registrarFimDoRetorno, SEM_AGENDAMENTO } from './agenda';
import { normalizeStoredPhone } from './telefone';

export const createEvent = (
    type: TipoEvento,
    description: string,
    date: string = new Date().toISOString(),
): EventoCliente => ({ id: crypto.randomUUID(), date, type, description });

const isProposalStatus = (status: Cliente['status']): boolean =>
    status === 'WhatsApp enviado' || status === 'E-mail enviado';

const describeAttempt = ({
    status,
    email,
    failureReason,
    messageCategory,
    proposalTemplateName,
}: TentativaContato): [TipoEvento, string] => {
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
    if (status === 'Lead não qualificado') return ['edicao', 'Marcado como lead não qualificado'];
    return ['sem-contato', `Sem envio: ${failureReason ?? 'motivo não informado'}`];
};

export const statusAoDesbloquear = ({ history }: Pick<Cliente, 'history'>): StatusContato => {
    const ultimoEnvio = history
        .filter(({ type }) => type === 'whatsapp' || type === 'email')
        .toSorted((a, b) => b.date.localeCompare(a.date))[0];
    if (ultimoEnvio?.type === 'whatsapp') return 'WhatsApp enviado';
    if (ultimoEnvio?.type === 'email') return 'E-mail enviado';
    return 'Pendente';
};

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export const getChaveContato = ({ phone, email }: Pick<Cliente, 'phone' | 'email'>): string | undefined =>
    phone || (email?.trim() ? `email:${normalizeEmail(email)}` : undefined);

export const hasEmail = (cliente: Pick<Cliente, 'email'>, email: string): boolean =>
    Boolean(cliente.email) && normalizeEmail(cliente.email ?? '') === normalizeEmail(email);

const findAttemptTarget = (clientes: Cliente[], { phone, email }: TentativaContato) =>
    phone
        ? clientes.find((cliente) => cliente.phone === phone)
        : email
          ? clientes.find((cliente) => hasEmail(cliente, email))
          : undefined;

export const applyTentativa = (
    clientes: Cliente[],
    attempt: TentativaContato,
    now: string = new Date().toISOString(),
): Cliente[] => {
    const existing = findAttemptTarget(clientes, attempt);
    const [type, description] = describeAttempt(attempt);
    const event = {
        ...createEvent(type, description, now),
        ...(attempt.message && { message: attempt.message }),
        ...(attempt.messageCategory && { messageCategory: attempt.messageCategory }),
        ...(attempt.proposalTemplateName && { proposalTemplateName: attempt.proposalTemplateName }),
    };
    const response: RespostaCliente | undefined = isProposalStatus(attempt.status)
        ? clienteRespondeu(existing?.response) && existing?.response !== CONTATO_DEPOIS
            ? existing?.response
            : 'Aguardando resposta'
        : existing?.response;

    if (!existing) {
        const cliente: Cliente = {
            ...attempt,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
            response,
            history: [createEvent('cadastro', 'Cliente cadastrado', now), event],
        };
        return [...clientes, cliente];
    }

    return clientes.map((cliente) =>
        cliente.id === existing.id
            ? registrarFimDoRetorno(
                  cliente,
                  {
                      ...cliente,
                      ...attempt,
                      phone: attempt.phone || cliente.phone,
                      email: attempt.email ?? cliente.email,
                      response,
                      ...(isProposalStatus(attempt.status) && {
                          ...SEM_AGENDAMENTO,
                          failureReason: undefined,
                      }),
                      updatedAt: now,
                      history: [...cliente.history, event],
                  },
                  event,
                  now,
              )
            : cliente,
    );
};

export interface LinhaImportacao {
    name: string;
    phone?: string;
    email?: string;
}

const getKnownKeys = (clientes: Cliente[]): Set<string> =>
    new Set(
        clientes.flatMap(({ phone, email }) => [
            ...(phone ? [phone] : []),
            ...(email ? [`email:${normalizeEmail(email)}`] : []),
        ]),
    );

export const applyImportacao = (
    clientes: Cliente[],
    rows: LinhaImportacao[],
    fileName: string,
    now: string = new Date().toISOString(),
): Cliente[] => {
    const known = getKnownKeys(clientes);

    const created: Cliente[] = rows
        .filter((row) => {
            const key = getChaveContato(row);
            return key !== undefined && !known.has(key);
        })
        .map(({ name, phone, email }) => ({
            name,
            ...(phone && { phone }),
            ...(email && { email }),
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
            hasWhatsApp: false,
            channel: 'Nenhum',
            status: 'Pendente',
            message: '',
            history: [createEvent('importacao', `Importado da planilha ${fileName}`, now)],
        }));

    return [...clientes, ...created];
};

export const applyUpdate = (
    clientes: Cliente[],
    id: string,
    changes: Partial<Cliente>,
    event?: EventoCliente,
    now: string = new Date().toISOString(),
): Cliente[] =>
    clientes.map((cliente) =>
        cliente.id === id
            ? registrarFimDoRetorno(
                  cliente,
                  {
                      ...cliente,
                      ...changes,
                      updatedAt: now,
                      history: event ? [...cliente.history, event] : cliente.history,
                  },
                  event,
                  now,
              )
            : cliente,
    );

const RENAMED_RESPONSES: Record<string, RespostaCliente> = {
    Respondeu: 'Interessado',
    'Fechou contrato': 'Encaminhado ao especialista',
};

const isRespostaCliente = (value: unknown): value is RespostaCliente =>
    RESPOSTAS_CLIENTE.some((resposta) => resposta === value);

const isStatusContato = (value: unknown): value is StatusContato =>
    STATUS_CONTATO.some((status) => status === value);

export const migrateResponse = (response?: string): RespostaCliente | undefined => {
    if (!response) return undefined;
    if (RENAMED_RESPONSES[response]) return RENAMED_RESPONSES[response];
    return isRespostaCliente(response) ? response : undefined;
};

export const normalizeStatus = (status: unknown): StatusContato =>
    isStatusContato(status) ? status : 'Sem contato';

export const normalizeChannel = (channel: unknown): Cliente['channel'] =>
    channel === 'WhatsApp' || channel === 'E-mail' || channel === 'Nenhum' ? channel : 'Nenhum';

const normalizePreferredChannel = (channel: unknown): Cliente['preferredChannel'] =>
    channel === 'WhatsApp' || channel === 'E-mail' ? channel : undefined;

const EVENT_TYPES: readonly TipoEvento[] = [
    'cadastro',
    'importacao',
    'whatsapp',
    'email',
    'sem-contato',
    'resposta',
    'edicao',
    'bloqueio',
    'ligacao',
];

const normalizeEvent = (event: unknown): EventoCliente | null => {
    if (typeof event !== 'object' || event === null || Array.isArray(event)) return null;
    const data = event as Record<string, unknown>;
    if (
        typeof data.id !== 'string' ||
        typeof data.date !== 'string' ||
        typeof data.description !== 'string' ||
        typeof data.type !== 'string' ||
        !EVENT_TYPES.includes(data.type as TipoEvento)
    ) {
        return null;
    }

    return {
        id: data.id,
        date: data.date,
        type: data.type as TipoEvento,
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

const normalizeRegistros = (value: unknown): RegistroAgendamento[] | undefined => {
    if (!Array.isArray(value)) return undefined;
    const registros = value.flatMap((item): RegistroAgendamento[] => {
        if (!item || typeof item !== 'object') return [];
        const data = item as Record<string, unknown>;
        if (typeof data.date !== 'string' || typeof data.encerradoEm !== 'string') return [];
        return [
            {
                id: typeof data.id === 'string' ? data.id : crypto.randomUUID(),
                date: data.date,
                situacao: data.situacao === 'concluido' ? 'concluido' : 'cancelado',
                encerradoEm: data.encerradoEm,
                ...(typeof data.time === 'string' && { time: data.time }),
                ...(typeof data.minutes === 'number' && { minutes: data.minutes }),
                ...(typeof data.note === 'string' && data.note && { note: data.note }),
                ...(CANAIS_RETORNO.some((canal) => canal === data.channel) && {
                    channel: data.channel as RegistroAgendamento['channel'],
                }),
                ...(data.confirmado === true && { confirmado: true }),
            },
        ];
    });
    return registros.length ? registros : undefined;
};

const normalizeHistory = (history: unknown): EventoCliente[] =>
    Array.isArray(history)
        ? history.map(normalizeEvent).filter((event): event is EventoCliente => event !== null)
        : [];

const normalizeOne = (raw: unknown): Cliente | null => {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
    const data = raw as Record<string, unknown>;
    const phone = typeof data.phone === 'string' ? normalizeStoredPhone(data.phone) : null;
    const email = typeof data.email === 'string' && data.email ? data.email : undefined;
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (!name || (!phone && !email?.includes('@'))) return null;

    const createdAt = typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString();
    const status = normalizeStatus(data.status);

    const cliente: Cliente = {
        id: typeof data.id === 'string' ? data.id : crypto.randomUUID(),
        createdAt,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : createdAt,
        name,
        ...(phone && { phone }),
        hasWhatsApp: data.hasWhatsApp === true,
        email,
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
        followUpNote:
            typeof data.followUpNote === 'string' && data.followUpNote ? data.followUpNote : undefined,
        followUpTime:
            typeof data.followUpTime === 'string' && /^\d{2}:\d{2}$/.test(data.followUpTime)
                ? data.followUpTime
                : undefined,
        followUpMinutes:
            typeof data.followUpMinutes === 'number' && data.followUpMinutes > 0
                ? data.followUpMinutes
                : undefined,
        followUpChannel: CANAIS_RETORNO.find((canal) => canal === data.followUpChannel),
        followUpConfirmado: data.followUpConfirmado === true || undefined,
        agendamentosAnteriores: normalizeRegistros(data.agendamentosAnteriores),
        message: typeof data.message === 'string' ? data.message : '',
        history: normalizeHistory(data.history),
    };

    if (cliente.history.length === 0) {
        const [type, description] = describeAttempt(cliente);
        cliente.history =
            status === 'Pendente'
                ? [createEvent('importacao', 'Importado de planilha', createdAt)]
                : [
                      createEvent('cadastro', 'Cliente cadastrado', createdAt),
                      createEvent(type, description, createdAt),
                  ];
    }

    return cliente;
};

export const normalizeClientes = (raw: unknown): Cliente[] => {
    if (!Array.isArray(raw)) return [];

    const byKey = new Map<string, Cliente>();

    raw.map((item) => normalizeOne(item))
        .filter((cliente): cliente is Cliente => cliente !== null)
        .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
        .forEach((cliente) => {
            const key = getChaveContato(cliente) ?? cliente.id;
            const previous = byKey.get(key);

            byKey.set(
                key,
                previous
                    ? {
                          ...cliente,
                          id: previous.id,
                          createdAt: previous.createdAt,
                          email: cliente.email ?? previous.email,
                          notes: cliente.notes ?? previous.notes,
                          history: [
                              ...previous.history,
                              ...cliente.history.filter(({ type }) => type !== 'cadastro'),
                          ],
                      }
                    : cliente,
            );
        });

    return [...byKey.values()];
};

export const ENCAMINHADO: RespostaCliente = 'Encaminhado ao especialista';

export const getForwardedDate = ({ history }: Cliente): string | undefined =>
    history.findLast(({ type, description }) => type === 'resposta' && description.includes(ENCAMINHADO))
        ?.date;

export const getForwarded = (clientes: Cliente[]): Cliente[] =>
    clientes
        .filter(({ response }) => response === ENCAMINHADO)
        .toSorted((a, b) => (getForwardedDate(b) ?? '').localeCompare(getForwardedDate(a) ?? ''));

export const getFilaPendentes = (
    clientes: Cliente[],
    skippedIds: ReadonlySet<string> = new Set(),
): Cliente[] =>
    clientes
        .filter(({ id, status }) => status === 'Pendente' && !skippedIds.has(id))
        .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt));

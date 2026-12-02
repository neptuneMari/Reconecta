import type { ClientResponse, ContactEventType, ContactRecord } from '../types/contact';
import { CLIENT_RESPONSES } from '../types/contact';
import { PROPOSAL_EVENTS } from './followUps';

export interface DateRange {
    start: Date;
    end: Date;
}

export type PeriodPreset = '7d' | '30d' | '90d' | 'mes' | 'tudo';

export const PERIOD_LABELS: Record<PeriodPreset, string> = {
    '7d': 'Últimos 7 dias',
    '30d': 'Últimos 30 dias',
    '90d': 'Últimos 90 dias',
    mes: 'Este mês',
    tudo: 'Todo o período',
};

const startOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const endOfDay = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

export const getPresetRange = (
    preset: PeriodPreset,
    records: ContactRecord[],
    now: Date = new Date(),
): DateRange => {
    const end = endOfDay(now);
    const daysAgo = (days: number) =>
        startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1));

    switch (preset) {
        case '7d':
            return { start: daysAgo(7), end };
        case '30d':
            return { start: daysAgo(30), end };
        case '90d':
            return { start: daysAgo(90), end };
        case 'mes':
            return { start: new Date(now.getFullYear(), now.getMonth(), 1), end };
        case 'tudo': {
            const first = records.reduce<string | undefined>(
                (oldest, { createdAt }) => (!oldest || createdAt < oldest ? createdAt : oldest),
                undefined,
            );
            return { start: startOfDay(first ? new Date(first) : now), end };
        }
    }
};

export const parseInputDate = (value: string, endOfTheDay = false): Date => {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return endOfTheDay ? endOfDay(date) : date;
};

export const toInputDate = (date: Date): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const inRange = (iso: string, { start, end }: DateRange): boolean => {
    const time = new Date(iso).getTime();
    return time >= start.getTime() && time <= end.getTime();
};

const NEW_CLIENT_EVENTS: ContactEventType[] = ['cadastro', 'importacao'];

export interface DailySeries {
    labels: string[];
    clients: number[];
    proposals: number[];
    responses: number[];
}

export const buildDailySeries = (records: ContactRecord[], range: DateRange): DailySeries => {
    const keys: string[] = [];
    const labels: string[] = [];

    for (
        let day = startOfDay(range.start);
        day <= range.end;
        day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)
    ) {
        keys.push(toInputDate(day));
        labels.push(day.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
    }

    const index = new Map(keys.map((key, position) => [key, position]));
    const series: DailySeries = {
        labels,
        clients: keys.map(() => 0),
        proposals: keys.map(() => 0),
        responses: keys.map(() => 0),
    };

    records.forEach(({ history }) =>
        history.forEach(({ date, type }) => {
            const position = index.get(toInputDate(new Date(date)));
            if (position === undefined) return;

            if (NEW_CLIENT_EVENTS.includes(type)) series.clients[position] += 1;
            if (PROPOSAL_EVENTS.includes(type)) series.proposals[position] += 1;
            if (type === 'resposta') series.responses[position] += 1;
        }),
    );

    return series;
};

export interface ReportSummary {
    newClients: number;
    proposalsSent: number;
    clientsWithProposal: number;
    responded: number;
    notResponded: number;
    responseRate: number;
    byChannel: { whatsapp: number; email: number; noContact: number; optOut: number };
    byResponse: Record<ClientResponse, number>;
}

const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

export interface OperationalInsights {
    channels: { channel: string; sent: number; responded: number; rate: number }[];
    messageTypes: { name: string; sent: number; responded: number; rate: number }[];
    specialists: { name: string; forwarded: number }[];
    responsibles: { name: string; clients: number }[];
    responseWeekdays: { name: string; responses: number }[];
    bestResponseHour?: number;
}

export const buildOperationalInsights = (records: ContactRecord[], range: DateRange): OperationalInsights => {
    const channelStats = new Map<string, { clients: Set<string>; responded: Set<string> }>();
    const messageStats = new Map<string, { clients: Set<string>; responded: Set<string> }>();
    const specialistStats = new Map<string, Set<string>>();
    const responsibleStats = new Map<string, Set<string>>();
    const weekdayCounts = Array.from({ length: 7 }, () => 0);
    const hourCounts = Array.from({ length: 24 }, () => 0);
    const weekdayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

    records.forEach((record) => {
        const proposals = record.history.filter(
            ({ type, date }) => PROPOSAL_EVENTS.includes(type) && inRange(date, range),
        );
        const responded = Boolean(record.response && record.response !== 'Aguardando resposta');

        proposals.forEach(({ type, messageCategory, proposalTemplateName }) => {
            const channel = type === 'email' ? 'E-mail' : 'WhatsApp';
            const channelEntry = channelStats.get(channel) ?? { clients: new Set(), responded: new Set() };
            channelEntry.clients.add(record.id);
            if (responded) channelEntry.responded.add(record.id);
            channelStats.set(channel, channelEntry);

            const category =
                proposalTemplateName ??
                messageCategory ??
                (type === 'email' ? 'Proposta por e-mail' : 'WhatsApp (antes da atualização)');
            const messageEntry = messageStats.get(category) ?? { clients: new Set(), responded: new Set() };
            messageEntry.clients.add(record.id);
            if (responded) messageEntry.responded.add(record.id);
            messageStats.set(category, messageEntry);
        });

        if (proposals.length) {
            const name = record.responsible?.trim() || 'Não informado';
            const clients = responsibleStats.get(name) ?? new Set<string>();
            clients.add(record.id);
            responsibleStats.set(name, clients);
        }

        record.history
            .filter(
                ({ type, description, date }) =>
                    type === 'resposta' &&
                    description.includes('Encaminhado ao especialista') &&
                    inRange(date, range),
            )
            .forEach(() => {
                const name = record.specialist?.trim() || 'Não informado';
                const people = specialistStats.get(name) ?? new Set<string>();
                people.add(record.id);
                specialistStats.set(name, people);
            });

        record.history
            .filter(({ type, date }) => type === 'resposta' && inRange(date, range))
            .forEach(({ date }) => {
                const timestamp = new Date(date);
                weekdayCounts[timestamp.getDay()] += 1;
                hourCounts[timestamp.getHours()] += 1;
            });
    });

    const summarize = (entries: Map<string, { clients: Set<string>; responded: Set<string> }>) =>
        [...entries.entries()]
            .map(([name, values]) => ({
                name,
                sent: values.clients.size,
                responded: values.responded.size,
                rate: percent(values.responded.size, values.clients.size),
            }))
            .sort((a, b) => b.sent - a.sent);

    const maxResponses = Math.max(...hourCounts);

    return {
        channels: summarize(channelStats).map(({ name, ...values }) => ({ channel: name, ...values })),
        messageTypes: summarize(messageStats),
        specialists: [...specialistStats.entries()]
            .map(([name, clients]) => ({ name, forwarded: clients.size }))
            .sort((a, b) => b.forwarded - a.forwarded),
        responsibles: [...responsibleStats.entries()]
            .map(([name, clients]) => ({ name, clients: clients.size }))
            .sort((a, b) => b.clients - a.clients),
        responseWeekdays: weekdayNames
            .map((name, day) => ({ name, responses: weekdayCounts[day] }))
            .sort((a, b) => b.responses - a.responses),
        bestResponseHour: maxResponses ? hourCounts.indexOf(maxResponses) : undefined,
    };
};

export const buildSummary = (records: ContactRecord[], range: DateRange): ReportSummary => {
    const byResponse = Object.fromEntries(CLIENT_RESPONSES.map((response) => [response, 0])) as Record<
        ClientResponse,
        number
    >;
    const byChannel = { whatsapp: 0, email: 0, noContact: 0, optOut: 0 };
    let newClients = 0;
    let proposalsSent = 0;
    let clientsWithProposal = 0;

    records.forEach((record) => {
        const events = record.history.filter(({ date }) => inRange(date, range));
        const proposals = events.filter(({ type }) => PROPOSAL_EVENTS.includes(type));

        newClients += events.filter(({ type }) => NEW_CLIENT_EVENTS.includes(type)).length;
        proposalsSent += proposals.length;

        if (events.some(({ type }) => type === 'sem-contato')) byChannel.noContact += 1;
        if (events.some(({ type }) => type === 'bloqueio')) byChannel.optOut += 1;
        if (proposals.length === 0) return;

        clientsWithProposal += 1;
        if (proposals.some(({ type }) => type === 'whatsapp')) byChannel.whatsapp += 1;
        else byChannel.email += 1;

        byResponse[record.response ?? 'Aguardando resposta'] += 1;
    });

    const notResponded = byResponse['Aguardando resposta'];
    const responded = clientsWithProposal - notResponded;

    return {
        newClients,
        proposalsSent,
        clientsWithProposal,
        responded,
        notResponded,
        responseRate: percent(responded, clientsWithProposal),
        byChannel,
        byResponse,
    };
};

export interface ActivityItem {
    id: string;
    clientId: string;
    clientName: string;
    type: ContactEventType;
    description: string;
    date: string;
}

export const getRecentActivity = (records: ContactRecord[], limit = 6): ActivityItem[] =>
    records
        .flatMap(({ id, name, history }) =>
            history.map((event) => ({ ...event, clientId: id, clientName: name })),
        )
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, limit);

export const toCumulative = (values: number[]): number[] => {
    let total = 0;
    return values.map((value) => (total += value));
};

export const compareWithPrevious = (values: number[], window = 7): { current: number; previous: number } => ({
    current: values.slice(-window).reduce((sum, value) => sum + value, 0),
    previous: values.slice(-window * 2, -window).reduce((sum, value) => sum + value, 0),
});

export interface NotRespondedItem {
    record: ContactRecord;
    lastProposalAt: string;
}

const isProposalEvent = (type: ContactEventType) => type === 'whatsapp' || type === 'email';

export const getNotResponded = (records: ContactRecord[], { start, end }: DateRange): NotRespondedItem[] =>
    records
        .filter(({ response }) => response === 'Aguardando resposta')
        .flatMap((record) => {
            const proposals = record.history.filter(({ type }) => isProposalEvent(type));
            const hasProposalInRange = proposals.some(
                ({ date }) => new Date(date) >= start && new Date(date) <= end,
            );
            const lastProposal = proposals.at(-1);
            return hasProposalInRange && lastProposal ? [{ record, lastProposalAt: lastProposal.date }] : [];
        })
        .toSorted((a, b) => a.lastProposalAt.localeCompare(b.lastProposalAt));

export type ReportPeriod = PeriodPreset | 'personalizado';

export const REPORT_PERIODS: ReportPeriod[] = ['7d', '30d', '90d', 'mes', 'tudo', 'personalizado'];

export const describePeriod = (period: ReportPeriod, { start, end }: DateRange): string =>
    period === 'personalizado'
        ? `${start.toLocaleDateString('pt-BR')} a ${end.toLocaleDateString('pt-BR')}`
        : PERIOD_LABELS[period].toLowerCase();

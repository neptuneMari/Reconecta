import type { RespostaCliente, TipoEvento, Cliente } from '../types/cliente';
import { RESPOSTAS_CLIENTE, clienteRespondeu, isRespostaDoCliente } from '../types/cliente';
import { PROPOSAL_EVENTS } from './retornos';
import { twoDigits } from './format';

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
    clientes: Cliente[],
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
            const first = clientes.reduce<string | undefined>(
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
    `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

const inRange = (iso: string, { start, end }: DateRange): boolean => {
    const time = new Date(iso).getTime();
    return time >= start.getTime() && time <= end.getTime();
};

const NEW_CLIENT_EVENTS: TipoEvento[] = ['cadastro', 'importacao'];

export interface DailySeries {
    labels: string[];
    clientes: number[];
    proposals: number[];
    responses: number[];
}

export const buildDailySeries = (clientes: Cliente[], range: DateRange): DailySeries => {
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
        clientes: keys.map(() => 0),
        proposals: keys.map(() => 0),
        responses: keys.map(() => 0),
    };

    clientes.forEach(({ history }) =>
        history.forEach(({ date, type, description }) => {
            const position = index.get(toInputDate(new Date(date)));
            if (position === undefined) return;

            if (NEW_CLIENT_EVENTS.includes(type)) series.clientes[position] += 1;
            if (PROPOSAL_EVENTS.includes(type)) series.proposals[position] += 1;
            if (isRespostaDoCliente({ type, description })) series.responses[position] += 1;
        }),
    );

    return series;
};

export interface ResumoRelatorio {
    novosClientes: number;
    proposalsSent: number;
    clientesComProposta: number;
    responded: number;
    notResponded: number;
    responseRate: number;
    byChannel: { whatsapp: number; email: number; noContact: number; optOut: number };
    byResponse: Record<RespostaCliente, number>;
    contatosRealizados: number;
    ligacoes: number;
    interessados: number;
    naoInteressados: number;
    tempoMedioResposta?: number;
}

const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

export interface IndicadoresOperacionais {
    channels: { channel: string; sent: number; responded: number; rate: number }[];
    messageTypes: { name: string; sent: number; responded: number; rate: number }[];
    specialists: { name: string; forwarded: number }[];
    responsibles: { name: string; clientes: number }[];
    responseWeekdays: { name: string; responses: number }[];
    responseHeatmap: number[][];
    bestResponseHour?: number;
}

export const buildIndicadoresOperacionais = (
    clientes: Cliente[],
    range: DateRange,
): IndicadoresOperacionais => {
    const channelStats = new Map<string, { clientes: Set<string>; responded: Set<string> }>();
    const messageStats = new Map<string, { clientes: Set<string>; responded: Set<string> }>();
    const specialistStats = new Map<string, Set<string>>();
    const responsibleStats = new Map<string, Set<string>>();
    const weekdayCounts = Array.from({ length: 7 }, () => 0);
    const hourCounts = Array.from({ length: 24 }, () => 0);
    const responseHeatmap = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
    const weekdayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

    clientes.forEach((cliente) => {
        const proposals = cliente.history.filter(
            ({ type, date }) => PROPOSAL_EVENTS.includes(type) && inRange(date, range),
        );
        const responded = clienteRespondeu(cliente.response);

        proposals.forEach(({ type, messageCategory, proposalTemplateName }) => {
            const channel = type === 'email' ? 'E-mail' : 'WhatsApp';
            const channelEntry = channelStats.get(channel) ?? { clientes: new Set(), responded: new Set() };
            channelEntry.clientes.add(cliente.id);
            if (responded) channelEntry.responded.add(cliente.id);
            channelStats.set(channel, channelEntry);

            const category =
                proposalTemplateName ??
                messageCategory ??
                (type === 'email' ? 'Proposta por e-mail' : 'WhatsApp (antes da atualização)');
            const messageEntry = messageStats.get(category) ?? { clientes: new Set(), responded: new Set() };
            messageEntry.clientes.add(cliente.id);
            if (responded) messageEntry.responded.add(cliente.id);
            messageStats.set(category, messageEntry);
        });

        if (proposals.length) {
            const name = cliente.responsible?.trim() || 'Não informado';
            const idsClientes = responsibleStats.get(name) ?? new Set<string>();
            idsClientes.add(cliente.id);
            responsibleStats.set(name, idsClientes);
        }

        cliente.history
            .filter(
                ({ type, description, date }) =>
                    type === 'resposta' &&
                    description.includes('Encaminhado ao especialista') &&
                    inRange(date, range),
            )
            .forEach(() => {
                const name = cliente.specialist?.trim() || 'Não informado';
                const people = specialistStats.get(name) ?? new Set<string>();
                people.add(cliente.id);
                specialistStats.set(name, people);
            });

        cliente.history
            .filter((event) => isRespostaDoCliente(event) && inRange(event.date, range))
            .forEach(({ date }) => {
                const timestamp = new Date(date);
                weekdayCounts[timestamp.getDay()] += 1;
                hourCounts[timestamp.getHours()] += 1;
                responseHeatmap[timestamp.getDay()][timestamp.getHours()] += 1;
            });
    });

    const summarize = (entries: Map<string, { clientes: Set<string>; responded: Set<string> }>) =>
        [...entries.entries()]
            .map(([name, values]) => ({
                name,
                sent: values.clientes.size,
                responded: values.responded.size,
                rate: percent(values.responded.size, values.clientes.size),
            }))
            .sort((a, b) => b.sent - a.sent);

    const maxResponses = Math.max(...hourCounts);

    return {
        channels: summarize(channelStats).map(({ name, ...values }) => ({ channel: name, ...values })),
        messageTypes: summarize(messageStats),
        specialists: [...specialistStats.entries()]
            .map(([name, clientes]) => ({ name, forwarded: clientes.size }))
            .sort((a, b) => b.forwarded - a.forwarded),
        responsibles: [...responsibleStats.entries()]
            .map(([name, clientes]) => ({ name, clientes: clientes.size }))
            .sort((a, b) => b.clientes - a.clientes),
        responseWeekdays: weekdayNames
            .map((name, day) => ({ name, responses: weekdayCounts[day] }))
            .sort((a, b) => b.responses - a.responses),
        responseHeatmap,
        bestResponseHour: maxResponses ? hourCounts.indexOf(maxResponses) : undefined,
    };
};

export const buildResumo = (clientes: Cliente[], range: DateRange): ResumoRelatorio => {
    const byResponse = Object.fromEntries(RESPOSTAS_CLIENTE.map((response) => [response, 0])) as Record<
        RespostaCliente,
        number
    >;
    const byChannel = { whatsapp: 0, email: 0, noContact: 0, optOut: 0 };
    let novosClientes = 0;
    let proposalsSent = 0;
    let clientesComProposta = 0;
    let contatosRealizados = 0;
    let ligacoes = 0;
    const esperas: number[] = [];

    clientes.forEach((cliente) => {
        let ultimaMensagem: number | undefined;
        [...cliente.history]
            .sort((a, b) => a.date.localeCompare(b.date))
            .forEach((evento) => {
                const time = Date.parse(evento.date);
                if (PROPOSAL_EVENTS.includes(evento.type)) ultimaMensagem = time;
                else if (isRespostaDoCliente(evento) && ultimaMensagem !== undefined) {
                    if (inRange(evento.date, range)) esperas.push(time - ultimaMensagem);
                    ultimaMensagem = undefined;
                }
            });

        const events = cliente.history.filter(({ date }) => inRange(date, range));
        const calls = events.filter(({ type }) => type === 'ligacao').length;
        ligacoes += calls;
        const proposals = events.filter(({ type }) => PROPOSAL_EVENTS.includes(type));

        novosClientes += events.filter(({ type }) => NEW_CLIENT_EVENTS.includes(type)).length;
        proposalsSent += proposals.length;
        contatosRealizados += proposals.length + calls;

        if (events.some(({ type }) => type === 'sem-contato')) byChannel.noContact += 1;
        if (events.some(({ type }) => type === 'bloqueio')) byChannel.optOut += 1;
        if (proposals.length === 0) return;

        clientesComProposta += 1;
        if (proposals.some(({ type }) => type === 'whatsapp')) byChannel.whatsapp += 1;
        else byChannel.email += 1;

        byResponse[cliente.response ?? 'Aguardando resposta'] += 1;
    });

    const notResponded = byResponse['Aguardando resposta'];
    const responded = clientesComProposta - notResponded - byResponse['Não recebe e-mail'];

    return {
        novosClientes,
        proposalsSent,
        clientesComProposta,
        responded,
        notResponded,
        responseRate: percent(responded, clientesComProposta),
        byChannel,
        byResponse,
        contatosRealizados,
        ligacoes,
        interessados: byResponse.Interessado + byResponse['Encaminhado ao especialista'],
        naoInteressados: byResponse['Não interessado'],
        tempoMedioResposta: esperas.length
            ? esperas.reduce((soma, valor) => soma + valor, 0) / esperas.length
            : undefined,
    };
};

export interface ItemAtividade {
    id: string;
    clienteId: string;
    nomeCliente: string;
    type: TipoEvento;
    description: string;
    date: string;
}

export const getAtividadesRecentes = (clientes: Cliente[], limit = 6): ItemAtividade[] =>
    clientes
        .flatMap(({ id, name, history }) =>
            history.map((event) => ({ ...event, clienteId: id, nomeCliente: name })),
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

export interface ItemSemResposta {
    cliente: Cliente;
    lastProposalAt: string;
}

const isProposalEvent = (type: TipoEvento) => type === 'whatsapp' || type === 'email';

export const getSemResposta = (clientes: Cliente[], { start, end }: DateRange): ItemSemResposta[] =>
    clientes
        .filter(({ response }) => response === 'Aguardando resposta')
        .flatMap((cliente) => {
            const proposals = cliente.history.filter(({ type }) => isProposalEvent(type));
            const hasProposalInRange = proposals.some(
                ({ date }) => new Date(date) >= start && new Date(date) <= end,
            );
            const lastProposal = proposals.at(-1);
            return hasProposalInRange && lastProposal ? [{ cliente, lastProposalAt: lastProposal.date }] : [];
        })
        .toSorted((a, b) => a.lastProposalAt.localeCompare(b.lastProposalAt));

export type PeriodoRelatorio = PeriodPreset | 'personalizado';

export const PERIODOS_RELATORIO: PeriodoRelatorio[] = ['7d', '30d', '90d', 'mes', 'tudo', 'personalizado'];

export const describePeriod = (period: PeriodoRelatorio, { start, end }: DateRange): string =>
    period === 'personalizado'
        ? `${start.toLocaleDateString('pt-BR')} a ${end.toLocaleDateString('pt-BR')}`
        : PERIOD_LABELS[period].toLowerCase();

export interface LinhaComparacao {
    label: string;
    atual: string;
    anterior: string;
    variacao: string;
    tom: 'melhor' | 'pior' | 'igual';
}

export const descreverEspera = (ms?: number): string => {
    if (ms === undefined) return '—';
    const horas = ms / (60 * 60 * 1000);
    if (horas < 1) return `${Math.max(1, Math.round(ms / 60000))} min`;
    if (horas < 24) return `${Math.round(horas)} h`;
    const dias = Math.round(horas / 24);
    return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
};

const variacaoPercentual = (atual: number, anterior: number): string => {
    if (anterior === 0) return atual === 0 ? '0%' : 'novo';
    const valor = Math.round(((atual - anterior) / anterior) * 100);
    return `${valor > 0 ? '+' : ''}${valor}%`;
};

const tomDe = (diferenca: number, maiorEhMelhor: boolean): LinhaComparacao['tom'] =>
    diferenca === 0 ? 'igual' : diferenca > 0 === maiorEhMelhor ? 'melhor' : 'pior';

export const compararResumos = (atual: ResumoRelatorio, anterior: ResumoRelatorio): LinhaComparacao[] => {
    const contagem = (label: string, a: number, b: number, maiorEhMelhor = true): LinhaComparacao => ({
        label,
        atual: a.toLocaleString('pt-BR'),
        anterior: b.toLocaleString('pt-BR'),
        variacao: variacaoPercentual(a, b),
        tom: tomDe(a - b, maiorEhMelhor),
    });
    const taxa = atual.responseRate - anterior.responseRate;
    const espera =
        atual.tempoMedioResposta !== undefined && anterior.tempoMedioResposta !== undefined
            ? atual.tempoMedioResposta - anterior.tempoMedioResposta
            : undefined;
    return [
        contagem('Clientes cadastrados', atual.novosClientes, anterior.novosClientes),
        contagem('Contatos realizados', atual.contatosRealizados, anterior.contatosRealizados),
        contagem('Ligações', atual.ligacoes, anterior.ligacoes),
        contagem('Clientes que responderam', atual.responded, anterior.responded),
        {
            label: 'Taxa de resposta',
            atual: `${atual.responseRate}%`,
            anterior: `${anterior.responseRate}%`,
            variacao: `${taxa > 0 ? '+' : ''}${taxa} p.p.`,
            tom: tomDe(taxa, true),
        },
        contagem('Interessados', atual.interessados, anterior.interessados),
        contagem('Não interessados', atual.naoInteressados, anterior.naoInteressados, false),
        {
            label: 'Tempo médio de resposta',
            atual: descreverEspera(atual.tempoMedioResposta),
            anterior: descreverEspera(anterior.tempoMedioResposta),
            variacao:
                espera === undefined || anterior.tempoMedioResposta === 0
                    ? '—'
                    : variacaoPercentual(atual.tempoMedioResposta!, anterior.tempoMedioResposta!),
            tom: espera === undefined ? 'igual' : tomDe(espera, false),
        },
    ];
};

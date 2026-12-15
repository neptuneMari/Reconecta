import type {
    Agendamento,
    CanalRetorno,
    Cliente,
    EventoCliente,
    RegistroAgendamento,
    TipoEvento,
} from '../types/cliente';
import { formatClock, twoDigits } from './format';

export type ChaveDia = string;

export const toChaveDia = (date: Date): ChaveDia =>
    `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

export const fromChaveDia = (key: ChaveDia): Date => {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day);
};

export const chaveDoRetorno = (iso: string): ChaveDia => toChaveDia(new Date(iso));

export const isoDoDia = (key: ChaveDia): string => fromChaveDia(key).toISOString();

export const formatDia = (key: ChaveDia): string => fromChaveDia(key).toLocaleDateString('pt-BR');

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export const diasEntre = (from: ChaveDia, to: ChaveDia): number =>
    Math.round((fromChaveDia(to).getTime() - fromChaveDia(from).getTime()) / MS_POR_DIA);

export const OPCOES_PRAZO = [
    { id: 'semana', label: 'Semana que vem', days: 7 },
    { id: '15dias', label: 'Em 15 dias', days: 15 },
    { id: 'mes', label: 'Mês que vem', months: 1 },
    { id: '3meses', label: 'Em 3 meses', months: 3 },
    { id: '6meses', label: 'Em 6 meses', months: 6 },
    { id: 'ano', label: 'Ano que vem', months: 12 },
] as const;

export type OpcaoPrazo = (typeof OPCOES_PRAZO)[number];

export const aplicarPrazo = (opcao: OpcaoPrazo, now: Date = new Date()): ChaveDia => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if ('days' in opcao) date.setDate(date.getDate() + opcao.days);
    else {
        const day = date.getDate();
        date.setDate(1);
        date.setMonth(date.getMonth() + opcao.months);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        date.setDate(Math.min(day, lastDay));
    }
    return toChaveDia(date);
};

export const descreverDistancia = (key: ChaveDia, now: Date = new Date()): string => {
    const days = diasEntre(toChaveDia(now), key);
    if (days === 0) return 'hoje';
    if (days === 1) return 'amanhã';
    if (days === -1) return 'atrasado há 1 dia';
    if (days < 0) return `atrasado há ${-days} dias`;
    return `em ${days} dias`;
};

export const getAgendados = (clientes: Cliente[]): Cliente[] =>
    clientes
        .filter(
            ({ nextFollowUpAt, response, status }) =>
                Boolean(nextFollowUpAt) &&
                response !== 'Não interessado' &&
                status !== 'Não deseja contato' &&
                status !== 'Lead não qualificado',
        )
        .toSorted((a, b) => (a.nextFollowUpAt ?? '').localeCompare(b.nextFollowUpAt ?? ''));

export const podeAgendar = ({ status, response }: Pick<Cliente, 'status' | 'response'>): boolean =>
    status !== 'Não deseja contato' && status !== 'Lead não qualificado' && response !== 'Não interessado';

export const getAgendadosVencidos = (clientes: Cliente[], now: Date = new Date()): Cliente[] => {
    const today = toChaveDia(now);
    return getAgendados(clientes).filter(
        ({ nextFollowUpAt }) => chaveDoRetorno(nextFollowUpAt ?? '') <= today,
    );
};

export const isAtrasado = (cliente: Cliente, now: Date = new Date()): boolean =>
    Boolean(cliente.nextFollowUpAt) && chaveDoRetorno(cliente.nextFollowUpAt ?? '') < toChaveDia(now);

export const semanasDoMes = (year: number, month: number): ChaveDia[][] => {
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7));
    const lastDay = new Date(year, month + 1, 0);
    const weeks: ChaveDia[][] = [];

    for (const cursor = new Date(start); cursor <= lastDay || cursor.getDay() !== 1;) {
        if (cursor.getDay() === 1) weeks.push([]);
        weeks[weeks.length - 1].push(toChaveDia(cursor));
        cursor.setDate(cursor.getDate() + 1);
    }

    return weeks;
};

export const buildLinkGoogleAgenda = (name: string, agendamento: Agendamento): string => {
    const { date: key, note, channel } = agendamento;
    const day = key.replaceAll('-', '');
    const range = intervaloDoAgendamento(agendamento);
    const dates = range
        ? [range.start, range.end].map((total) => `${day}T${formatClock(total).replace(':', '')}00`).join('/')
        : `${day}/${toChaveDia(new Date(fromChaveDia(key).getTime() + MS_POR_DIA)).replaceAll('-', '')}`;
    const details = [
        channel && `Falar por ${CANAL_RETORNO_LABEL[channel]}.`,
        note?.trim() && `O que ${name} disse: ${note.trim()}`,
        'Lembrete criado pelo Reconecta.',
    ]
        .filter(Boolean)
        .join('\n');
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: `Retornar contato: ${name}`,
        dates,
        details,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

export const getDiaRetorno = (cliente: Cliente): ChaveDia | undefined =>
    getAgendados([cliente]).length ? chaveDoRetorno(cliente.nextFollowUpAt ?? '') : undefined;

export const CANAL_RETORNO_LABEL: Record<CanalRetorno, string> = {
    whatsapp: 'WhatsApp',
    ligacao: 'Ligação',
    email: 'E-mail',
};

export const DURACOES = [15, 30, 45, 60, 90] as const;
export const DURACAO_PADRAO = 30;

export const descreverDuracao = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return `${rest} min`;
    return rest ? `${hours}h${twoDigits(rest)}` : `${hours} h`;
};

export const SEM_AGENDAMENTO = {
    followUpConfirmado: undefined,
    nextFollowUpAt: undefined,
    followUpNote: undefined,
    followUpTime: undefined,
    followUpMinutes: undefined,
    followUpChannel: undefined,
} satisfies Partial<Cliente>;

export const camposDoAgendamento = ({
    date,
    note,
    time,
    minutes,
    channel,
}: Agendamento): Partial<Cliente> => ({
    nextFollowUpAt: isoDoDia(date),
    followUpNote: note?.trim() || undefined,
    followUpTime: time || undefined,
    followUpMinutes: time ? (minutes ?? DURACAO_PADRAO) : undefined,
    followUpChannel: channel,
    followUpConfirmado: undefined,
});

export const agendamentoDoCliente = (cliente: Cliente): Agendamento | undefined =>
    cliente.nextFollowUpAt
        ? {
              date: chaveDoRetorno(cliente.nextFollowUpAt),
              note: cliente.followUpNote,
              time: cliente.followUpTime,
              minutes: cliente.followUpMinutes,
              channel: cliente.followUpChannel,
          }
        : undefined;

const CONCLUEM: TipoEvento[] = ['whatsapp', 'email', 'ligacao'];

export const registrarFimDoRetorno = (
    antes: Cliente,
    depois: Cliente,
    event?: EventoCliente,
    now: string = new Date().toISOString(),
): Cliente => {
    const anterior = agendamentoDoCliente(antes);
    if (!anterior || depois.nextFollowUpAt) return depois;
    const registro: RegistroAgendamento = {
        ...anterior,
        id: crypto.randomUUID(),
        situacao: event && CONCLUEM.includes(event.type) ? 'concluido' : 'cancelado',
        encerradoEm: now,
        ...(antes.followUpConfirmado && { confirmado: true }),
    };
    return {
        ...depois,
        followUpConfirmado: undefined,
        agendamentosAnteriores: [...(antes.agendamentosAnteriores ?? []), registro],
    };
};

const paraMinutos = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

export const intervaloDoAgendamento = ({
    time,
    minutes,
}: Pick<Agendamento, 'time' | 'minutes'>): { start: number; end: number } | undefined =>
    time ? { start: paraMinutos(time), end: paraMinutos(time) + (minutes ?? DURACAO_PADRAO) } : undefined;

export const descreverHorario = (agendamento: Pick<Agendamento, 'time' | 'minutes'>): string | undefined => {
    const range = intervaloDoAgendamento(agendamento);
    return range && `${formatClock(range.start)}–${formatClock(range.end)}`;
};

export const descreverAgendamento = (agendamento: Agendamento): string =>
    [
        formatDia(agendamento.date),
        agendamento.time && ` às ${agendamento.time}`,
        agendamento.channel && ` por ${CANAL_RETORNO_LABEL[agendamento.channel]}`,
        agendamento.note?.trim() && ` · ${agendamento.note.trim()}`,
    ]
        .filter(Boolean)
        .join('');

export const getConflitos = (clientes: Cliente[], agendamento: Agendamento, ignoreId?: string): Cliente[] => {
    const range = intervaloDoAgendamento(agendamento);
    if (!range) return [];
    return getAgendados(clientes).filter((cliente) => {
        if (cliente.id === ignoreId) return false;
        const other = agendamentoDoCliente(cliente);
        const otherRange = other && other.date === agendamento.date && intervaloDoAgendamento(other);
        return Boolean(otherRange && otherRange.start < range.end && range.start < otherRange.end);
    });
};

export const EXPEDIENTE = { inicio: 9 * 60, fim: 18 * 60, passo: 30 };

export const horariosLivres = (
    clientes: Cliente[],
    date: ChaveDia,
    minutes: number = DURACAO_PADRAO,
    ignoreId?: string,
    now: Date = new Date(),
): string[] => {
    const ocupados = getAgendados(clientes).flatMap((cliente) => {
        if (cliente.id === ignoreId) return [];
        const agendamento = agendamentoDoCliente(cliente);
        const range = agendamento?.date === date && intervaloDoAgendamento(agendamento);
        return range ? [range] : [];
    });
    const agora = date === toChaveDia(now) ? now.getHours() * 60 + now.getMinutes() : -1;
    const livres: string[] = [];
    for (let start = EXPEDIENTE.inicio; start + minutes <= EXPEDIENTE.fim; start += EXPEDIENTE.passo) {
        if (start <= agora) continue;
        const end = start + minutes;
        if (ocupados.every((range) => end <= range.start || range.end <= start))
            livres.push(formatClock(start));
    }
    return livres;
};

const pascoa = (year: number): Date => {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
};

const FERIADOS_FIXOS: [number, number, string][] = [
    [1, 1, 'Confraternização Universal'],
    [4, 21, 'Tiradentes'],
    [5, 1, 'Dia do Trabalho'],
    [9, 7, 'Independência do Brasil'],
    [10, 12, 'Nossa Senhora Aparecida'],
    [11, 2, 'Finados'],
    [11, 15, 'Proclamação da República'],
    [11, 20, 'Dia da Consciência Negra'],
    [12, 25, 'Natal'],
];

const feriadosCache = new Map<number, Map<ChaveDia, string>>();

export const feriadosDoAno = (year: number): Map<ChaveDia, string> => {
    const cached = feriadosCache.get(year);
    if (cached) return cached;
    const easter = pascoa(year);
    const daEaster = (days: number) =>
        toChaveDia(new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + days));
    const feriados = new Map<ChaveDia, string>([
        ...FERIADOS_FIXOS.map(([month, day, name]): [ChaveDia, string] => [
            `${year}-${twoDigits(month)}-${twoDigits(day)}`,
            name,
        ]),
        [daEaster(-48), 'Carnaval'],
        [daEaster(-47), 'Carnaval'],
        [daEaster(-2), 'Sexta-feira Santa'],
        [daEaster(60), 'Corpus Christi'],
    ]);
    feriadosCache.set(year, feriados);
    return feriados;
};

export const getFeriado = (key: ChaveDia): string | undefined =>
    feriadosDoAno(Number(key.slice(0, 4))).get(key);

export const isFimDeSemana = (key: ChaveDia): boolean => [0, 6].includes(fromChaveDia(key).getDay());

export const OPCOES_ADIAR = [
    { id: 'amanha', label: 'Amanhã', days: 1 },
    { id: 'semana', label: 'Semana que vem', days: 7 },
] as const;

export const adiar = (
    agendamento: Agendamento | undefined,
    days: number,
    now: Date = new Date(),
): Agendamento => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return { ...agendamento, date: toChaveDia(date) };
};

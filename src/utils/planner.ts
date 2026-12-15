import type { CanalRetorno, Cliente, EventoCliente, RegistroAgendamento, TipoEvento } from '../types/cliente';
import {
    agendamentoDoCliente,
    chaveDoRetorno,
    getAgendados,
    intervaloDoAgendamento,
    toChaveDia,
    fromChaveDia,
    type ChaveDia,
} from './agenda';
import { soRestaLigar } from './ligacoes';
import { isLimiteRetornosAtingido, PROPOSAL_EVENTS, type RegrasRetorno } from './retornos';
import { normalizeText } from './busca';

export type TipoTarefa = 'agendado' | 'previsto';

export interface Tarefa {
    cliente: Cliente;
    tipo: TipoTarefa;
    dia: ChaveDia;
}

export interface Feito {
    cliente: Cliente;
    evento: EventoCliente;
    dia: ChaveDia;
}

export const EVENTOS_FEITOS: TipoEvento[] = ['whatsapp', 'email', 'ligacao', 'resposta'];

const somarDias = (key: ChaveDia, days: number): ChaveDia => {
    const date = fromChaveDia(key);
    date.setDate(date.getDate() + days);
    return toChaveDia(date);
};

export const getPrevistos = (clientes: Cliente[], rules: RegrasRetorno, now: Date = new Date()): Tarefa[] => {
    const today = toChaveDia(now);
    return clientes.flatMap((cliente) => {
        if (
            cliente.response !== 'Aguardando resposta' ||
            cliente.nextFollowUpAt ||
            cliente.status === 'Não deseja contato' ||
            cliente.status === 'Lead não qualificado' ||
            isLimiteRetornosAtingido(cliente, rules)
        )
            return [];
        const lastProposal = cliente.history.findLast(({ type }) => PROPOSAL_EVENTS.includes(type));
        if (!lastProposal) return [];
        const due = somarDias(toChaveDia(new Date(lastProposal.date)), rules.followUpDays);
        return [{ cliente, tipo: 'previsto' as const, dia: due < today ? today : due }];
    });
};

export const horarioDaTarefa = ({ cliente, tipo }: Tarefa) => {
    const agendamento = tipo === 'agendado' ? agendamentoDoCliente(cliente) : undefined;
    return agendamento && intervaloDoAgendamento(agendamento);
};

export const getTarefas = (clientes: Cliente[], rules: RegrasRetorno, now: Date = new Date()): Tarefa[] =>
    [
        ...getAgendados(clientes).map((cliente) => ({
            cliente,
            tipo: 'agendado' as const,
            dia: chaveDoRetorno(cliente.nextFollowUpAt ?? ''),
        })),
        ...getPrevistos(clientes, rules, now),
    ].toSorted(
        (a, b) =>
            a.dia.localeCompare(b.dia) ||
            (horarioDaTarefa(a)?.start ?? Infinity) - (horarioDaTarefa(b)?.start ?? Infinity),
    );

export const getFeitos = (clientes: Cliente[]): Feito[] =>
    clientes
        .flatMap((cliente) =>
            cliente.history
                .filter(({ type }) => EVENTOS_FEITOS.includes(type))
                .map((evento) => ({ cliente, evento, dia: toChaveDia(new Date(evento.date)) })),
        )
        .toSorted((a, b) => a.evento.date.localeCompare(b.evento.date));

export const agrupar = <T extends { dia: ChaveDia }>(items: T[]): Map<ChaveDia, T[]> => {
    const groups = new Map<ChaveDia, T[]>();
    items.forEach((item) => groups.set(item.dia, [...(groups.get(item.dia) ?? []), item]));
    return groups;
};

export const diasDaSemana = (key: ChaveDia): ChaveDia[] => {
    const date = fromChaveDia(key);
    const monday = somarDias(key, -((date.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => somarDias(monday, index));
};

export const moverDia = somarDias;

export const moverMes = (key: ChaveDia, delta: number): ChaveDia => {
    const date = fromChaveDia(key);
    return toChaveDia(new Date(date.getFullYear(), date.getMonth() + delta, 1));
};

export type Tom = TipoTarefa | 'atrasado' | 'feito';

export const tomDaTarefa = ({ tipo, dia }: Tarefa, today: ChaveDia): Tom =>
    tipo === 'agendado' && dia < today ? 'atrasado' : tipo;

export const situacaoDaTarefa = (tarefa: Tarefa, today: ChaveDia): string => {
    const tom = tomDaTarefa(tarefa, today);
    if (tom === 'atrasado') return 'Atrasado';
    if (tom === 'previsto') return 'Sem resposta';
    if (tom === 'feito') return 'Feito';
    return tarefa.cliente.followUpConfirmado ? 'Confirmado' : 'A confirmar';
};

export interface FiltroPlanner {
    busca: string;
    ocultos: Tom[];
    canal: CanalRetorno | 'todos';
}

export const FILTRO_VAZIO: FiltroPlanner = { busca: '', ocultos: [], canal: 'todos' };

const combinaBusca = (cliente: Cliente, busca: string, extra = ''): boolean => {
    const termo = normalizeText(busca.trim());
    if (!termo) return true;
    const digits = termo.replace(/\D/g, '');
    return (
        normalizeText(
            [cliente.name, cliente.email, cliente.followUpNote, extra].filter(Boolean).join(' '),
        ).includes(termo) || Boolean(digits && cliente.phone?.replace(/\D/g, '').includes(digits))
    );
};

const CANAL_DO_EVENTO: Partial<Record<TipoEvento, CanalRetorno>> = {
    whatsapp: 'whatsapp',
    email: 'email',
    ligacao: 'ligacao',
};

export const filtrarTarefas = (tarefas: Tarefa[], filtro: FiltroPlanner, today: ChaveDia): Tarefa[] =>
    tarefas.filter(
        (tarefa) =>
            !filtro.ocultos.includes(tomDaTarefa(tarefa, today)) &&
            (filtro.canal === 'todos' || tarefa.cliente.followUpChannel === filtro.canal) &&
            combinaBusca(tarefa.cliente, filtro.busca),
    );

export interface RetornoEncerrado {
    cliente: Cliente;
    registro: RegistroAgendamento;
}

export const getHistoricoAgendamentos = (clientes: Cliente[]): RetornoEncerrado[] =>
    clientes
        .flatMap((cliente) =>
            (cliente.agendamentosAnteriores ?? []).map((registro) => ({ cliente, registro })),
        )
        .sort(
            (a, b) =>
                b.registro.date.localeCompare(a.registro.date) ||
                b.registro.encerradoEm.localeCompare(a.registro.encerradoEm),
        );

export const filtrarHistorico = (itens: RetornoEncerrado[], filtro: FiltroPlanner): RetornoEncerrado[] =>
    itens.filter(
        ({ cliente, registro }) =>
            (filtro.canal === 'todos' || registro.channel === filtro.canal) &&
            combinaBusca(cliente, filtro.busca, registro.note),
    );

export type PeriodoLista = 7 | 30 | 'todos';

export const tarefasNoPeriodo = (tarefas: Tarefa[], periodo: PeriodoLista, today: ChaveDia): Tarefa[] =>
    periodo === 'todos' ? tarefas : tarefas.filter(({ dia }) => dia <= somarDias(today, periodo));

export const historicoNoPeriodo = (
    itens: RetornoEncerrado[],
    periodo: PeriodoLista,
    today: ChaveDia,
): RetornoEncerrado[] =>
    periodo === 'todos' ? itens : itens.filter(({ registro }) => registro.date >= somarDias(today, -periodo));

export const filtrarFeitos = (feitos: Feito[], filtro: FiltroPlanner): Feito[] =>
    filtro.ocultos.includes('feito')
        ? []
        : feitos.filter(
              ({ cliente, evento }) =>
                  (filtro.canal === 'todos' || CANAL_DO_EVENTO[evento.type] === filtro.canal) &&
                  combinaBusca(cliente, filtro.busca, evento.description),
          );

export interface Bloco<T> {
    item: T;
    start: number;
    end: number;
    column: number;
    columns: number;
}

export const distribuirBlocos = <T>(items: { item: T; start: number; end: number }[]): Bloco<T>[] => {
    const sorted = items.toSorted((a, b) => a.start - b.start || b.end - a.end);
    const result: Bloco<T>[] = [];
    let group: Bloco<T>[] = [];
    let groupEnd = -1;
    const closeGroup = () => {
        const columns = Math.max(1, ...group.map(({ column }) => column + 1));
        group.forEach((bloco) => result.push({ ...bloco, columns }));
        group = [];
    };

    sorted.forEach((entry) => {
        if (entry.start >= groupEnd) {
            closeGroup();
            groupEnd = -1;
        }
        const ends: number[] = [];
        group.forEach(({ column, end }) => (ends[column] = Math.max(ends[column] ?? -1, end)));
        let column = ends.findIndex((end) => end <= entry.start);
        if (column === -1) column = ends.length;
        group.push({ ...entry, column, columns: 1 });
        groupEnd = Math.max(groupEnd, entry.end);
    });
    closeGroup();
    return result;
};

export const faixaDeHoras = (ranges: { start: number; end: number }[]): { first: number; last: number } => ({
    first: Math.min(8, ...ranges.map(({ start }) => Math.floor(start / 60))),
    last: Math.min(24, Math.max(19, ...ranges.map(({ end }) => Math.ceil(end / 60)))),
});

export const minutosDoDia = (date: Date): number => date.getHours() * 60 + date.getMinutes();

export const canalParaContatar = (cliente: Cliente): CanalRetorno | undefined => {
    if (cliente.followUpChannel === 'ligacao') return cliente.phone ? 'ligacao' : undefined;
    if (cliente.followUpChannel) return cliente.followUpChannel;
    return cliente.phone && soRestaLigar(cliente) ? 'ligacao' : undefined;
};

export const resumirDia = (tarefas: Tarefa[], today: ChaveDia) => {
    const agendadosHoje = tarefas.filter(({ tipo, dia }) => tipo === 'agendado' && dia === today);
    return {
        comHorario: agendadosHoje.filter((tarefa) => horarioDaTarefa(tarefa)),
        semHorario: agendadosHoje.filter((tarefa) => !horarioDaTarefa(tarefa)),
        atrasados: tarefas.filter((tarefa) => tomDaTarefa(tarefa, today) === 'atrasado'),
        semResposta: tarefas.filter(({ tipo, dia }) => tipo === 'previsto' && dia === today),
    };
};

export type ComoContatar =
    { kind: 'ligar'; cliente: Cliente & { phone: string } } | { kind: 'fluxo'; cliente: Cliente };

export const comoContatar = (cliente: Cliente): ComoContatar => {
    const canal = canalParaContatar(cliente);
    if (canal === 'ligacao' && cliente.phone)
        return { kind: 'ligar', cliente: { ...cliente, phone: cliente.phone } };
    if (canal)
        return {
            kind: 'fluxo',
            cliente: { ...cliente, preferredChannel: canal === 'email' ? 'E-mail' : 'WhatsApp' },
        };
    return { kind: 'fluxo', cliente };
};

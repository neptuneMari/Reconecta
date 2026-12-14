import type { CanalRetorno, Cliente, EventoCliente, TipoEvento } from '../types/cliente';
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

/**
 * agendado: a pessoa marcou o dia (o cliente pediu ou ela escolheu).
 * previsto: ninguém marcou; é o dia em que o prazo padrão de retorno vence.
 */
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

/** O que conta como trabalho feito no dia. */
export const EVENTOS_FEITOS: TipoEvento[] = ['whatsapp', 'email', 'ligacao', 'resposta'];

const somarDias = (key: ChaveDia, days: number): ChaveDia => {
    const date = fromChaveDia(key);
    date.setDate(date.getDate() + days);
    return toChaveDia(date);
};

/**
 * Retornos previstos: quem está aguardando resposta, sem dia marcado, entra no dia em que o prazo vence.
 * Se o prazo já venceu, a tarefa fica em hoje (é o que falta fazer agora).
 */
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

/** Início e fim (minutos desde a meia-noite) da tarefa que tem horário marcado. */
export const horarioDaTarefa = ({ cliente, tipo }: Tarefa) => {
    const agendamento = tipo === 'agendado' ? agendamentoDoCliente(cliente) : undefined;
    return agendamento && intervaloDoAgendamento(agendamento);
};

/** Agendados e previstos; em cada dia, primeiro os com horário (em ordem), depois os sem horário. */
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

/** Os 7 dias (domingo a sábado) da semana que contém o dia. */
export const diasDaSemana = (key: ChaveDia): ChaveDia[] => {
    const date = fromChaveDia(key);
    const sunday = somarDias(key, -date.getDay());
    return Array.from({ length: 7 }, (_, index) => somarDias(sunday, index));
};

export const moverDia = somarDias;

export const moverMes = (key: ChaveDia, delta: number): ChaveDia => {
    const date = fromChaveDia(key);
    return toChaveDia(new Date(date.getFullYear(), date.getMonth() + delta, 1));
};

/** Tipos que a legenda mostra e que dá para filtrar. */
export type Tom = TipoTarefa | 'atrasado' | 'feito';

/** Cor do item: agendado que já passou vira atrasado. */
export const tomDaTarefa = ({ tipo, dia }: Tarefa, today: ChaveDia): Tom =>
    tipo === 'agendado' && dia < today ? 'atrasado' : tipo;

export interface FiltroPlanner {
    busca: string;
    /** Tipos escondidos (a legenda liga e desliga cada um). */
    ocultos: Tom[];
    canal: CanalRetorno | 'todos';
}

export const FILTRO_VAZIO: FiltroPlanner = { busca: '', ocultos: [], canal: 'todos' };

const normalizar = (text: string) =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

const combinaBusca = (cliente: Cliente, busca: string, extra = ''): boolean => {
    const termo = normalizar(busca.trim());
    if (!termo) return true;
    const digits = termo.replace(/\D/g, '');
    return (
        normalizar(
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

export const filtrarFeitos = (feitos: Feito[], filtro: FiltroPlanner): Feito[] =>
    filtro.ocultos.includes('feito')
        ? []
        : feitos.filter(
              ({ cliente, evento }) =>
                  (filtro.canal === 'todos' || CANAL_DO_EVENTO[evento.type] === filtro.canal) &&
                  combinaBusca(cliente, filtro.busca, evento.description),
          );

export const filtroAtivo = ({ busca, ocultos, canal }: FiltroPlanner): boolean =>
    Boolean(busca.trim()) || ocultos.length > 0 || canal !== 'todos';

export interface Bloco<T> {
    item: T;
    start: number;
    end: number;
    /** Coluna do bloco e total de colunas do grupo que se sobrepõe (para dividir a largura). */
    column: number;
    columns: number;
}

/** Distribui blocos com horário em colunas, para os que se sobrepõem ficarem lado a lado. */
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

/** Faixa de horas que a linha do tempo mostra: 8h às 19h, ampliada para caber todos os blocos. */
export const faixaDeHoras = (ranges: { start: number; end: number }[]): { first: number; last: number } => ({
    first: Math.min(8, ...ranges.map(({ start }) => Math.floor(start / 60))),
    last: Math.min(24, Math.max(19, ...ranges.map(({ end }) => Math.ceil(end / 60)))),
});

export const minutosDoDia = (date: Date): number => date.getHours() * 60 + date.getMinutes();

/**
 * Por onde o botão "Contatar" da agenda fala com o cliente: o canal marcado no agendamento;
 * sem canal marcado, ligação quando o telefone é o único caminho que sobrou.
 */
export const canalParaContatar = (cliente: Cliente): CanalRetorno | undefined => {
    if (cliente.followUpChannel === 'ligacao') return cliente.phone ? 'ligacao' : undefined;
    if (cliente.followUpChannel) return cliente.followUpChannel;
    return cliente.phone && soRestaLigar(cliente) ? 'ligacao' : undefined;
};

/** O que tem para hoje, separado como o resumo da manhã mostra. */
export const resumirDia = (tarefas: Tarefa[], today: ChaveDia) => {
    const agendadosHoje = tarefas.filter(({ tipo, dia }) => tipo === 'agendado' && dia === today);
    return {
        comHorario: agendadosHoje.filter((tarefa) => horarioDaTarefa(tarefa)),
        semHorario: agendadosHoje.filter((tarefa) => !horarioDaTarefa(tarefa)),
        atrasados: tarefas.filter((tarefa) => tomDaTarefa(tarefa, today) === 'atrasado'),
        semResposta: tarefas.filter(({ tipo, dia }) => tipo === 'previsto' && dia === today),
    };
};

/**
 * Como contatar um retorno: ligação abre a janela de ligar; WhatsApp ou e-mail abrem o fluxo já no canal
 * combinado; sem canal definido, o fluxo escolhe.
 */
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

import { clienteRespondeu, isRespostaDoCliente, type Cliente } from '../types/cliente';
import { hasProposta, PROPOSAL_EVENTS } from './retornos';

export const MINUTOS_ECONOMIZADOS_POR_CONTATO = 3;

const DAY = 24 * 60 * 60 * 1000;

export interface TempoEconomizado {
    contatosSemana: number;
    weekMinutes: number;
    totalContatos: number;
    totalMinutes: number;
    contatosHoje: number;
}

export const buildTempoEconomizado = (clientes: Cliente[], now: Date = new Date()): TempoEconomizado => {
    const weekStart = now.getTime() - 7 * DAY;
    const today = now.toDateString();
    let totalContatos = 0;
    let contatosSemana = 0;
    let contatosHoje = 0;

    clientes.forEach(({ history }) =>
        history.forEach(({ type, date }) => {
            if (!PROPOSAL_EVENTS.includes(type)) return;
            const time = new Date(date);
            totalContatos += 1;
            if (time.getTime() >= weekStart && time.getTime() <= now.getTime()) contatosSemana += 1;
            if (time.toDateString() === today) contatosHoje += 1;
        }),
    );

    return {
        contatosSemana,
        weekMinutes: contatosSemana * MINUTOS_ECONOMIZADOS_POR_CONTATO,
        totalContatos,
        totalMinutes: totalContatos * MINUTOS_ECONOMIZADOS_POR_CONTATO,
        contatosHoje,
    };
};

export const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return `${rest}min`;
    return rest ? `${hours}h ${rest}min` : `${hours}h`;
};

export interface EtapaFunil {
    label: string;
    hint: string;
    count: number;
    fromPrevious?: number;
}

const POSITIVE = new Set(['Interessado', 'Encaminhado ao especialista']);

export const buildFunil = (clientes: Cliente[]): EtapaFunil[] => {
    const contacted = clientes.filter((cliente) => hasProposta(cliente));
    const responded = contacted.filter(({ response }) => clienteRespondeu(response));
    const interested = responded.filter(({ response }) => POSITIVE.has(response ?? ''));
    const forwarded = interested.filter(({ response }) => response === 'Encaminhado ao especialista');

    const stages = [
        { label: 'Na base', hint: 'cadastrados', count: clientes.length },
        { label: 'Contatados', hint: 'receberam mensagem', count: contacted.length },
        { label: 'Responderam', hint: 'qualquer resposta', count: responded.length },
        { label: 'Interessados', hint: 'pediram proposta', count: interested.length },
        { label: 'Encaminhados', hint: 'para o especialista', count: forwarded.length },
    ];

    return stages.map((stage, index) => {
        const previous = stages[index - 1]?.count;
        return index === 0
            ? stage
            : { ...stage, fromPrevious: previous ? Math.round((stage.count / previous) * 100) : 0 };
    });
};

export const buildResumoDiario = (clientes: Cliente[], now: Date = new Date()): string => {
    const today = now.toDateString();
    const isToday = (date: string) => new Date(date).toDateString() === today;
    let contacts = 0;
    let responses = 0;
    let interested = 0;
    let forwarded = 0;

    clientes.forEach(({ history }) =>
        history
            .filter(({ date }) => isToday(date))
            .forEach(({ type, description }) => {
                if (PROPOSAL_EVENTS.includes(type)) contacts += 1;
                if (!isRespostaDoCliente({ type, description })) return;
                responses += 1;
                if (description.includes('Interessado')) interested += 1;
                if (description.includes('Encaminhado')) forwarded += 1;
            }),
    );

    const pending = clientes.filter(({ status }) => status === 'Pendente').length;

    return [
        `Resumo de ${now.toLocaleDateString('pt-BR')}`,
        `• ${contacts} contatos enviados (cerca de ${formatDuration(contacts * MINUTOS_ECONOMIZADOS_POR_CONTATO)} economizados)`,
        `• ${responses} respostas registradas`,
        `• ${interested} interessados e ${forwarded} encaminhados ao especialista`,
        `• ${pending} clientes ainda pendentes`,
    ].join('\n');
};

export const COLUNAS_QUADRO = [
    { id: 'Pendente', title: 'Pendentes', droppable: false },
    { id: 'Aguardando resposta', title: 'Aguardando resposta', droppable: true },
    { id: 'Interessado', title: 'Interessados', droppable: true },
    { id: 'Pediu para entrar em contato depois', title: 'Contato depois', droppable: true },
    { id: 'Encaminhado ao especialista', title: 'Encaminhados', droppable: true },
    { id: 'Não interessado', title: 'Não interessados', droppable: true },
    { id: 'Não recebe e-mail', title: 'E-mail voltou', droppable: true },
] as const;

export type ColunaQuadro = (typeof COLUNAS_QUADRO)[number]['id'];

export const getColunaQuadro = (cliente: Cliente): ColunaQuadro | undefined => {
    if (['Não deseja contato', 'Sem contato', 'Lead não qualificado'].includes(cliente.status))
        return undefined;
    if (!hasProposta(cliente)) return 'Pendente';
    return cliente.response ?? 'Aguardando resposta';
};

export const canMoveTo = (cliente: Cliente, column: ColunaQuadro): boolean =>
    column !== 'Pendente' &&
    hasProposta(cliente) &&
    getColunaQuadro(cliente) !== undefined &&
    getColunaQuadro(cliente) !== column;

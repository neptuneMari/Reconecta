import type { Task } from '../services/tasks';
import { CONTATO_DEPOIS, type Cliente } from '../types/cliente';
import type { ConfiguracoesAvisos } from '../types/configuracoes';
import { pluralize } from './format';
import { precisaLigar } from './ligacoes';
import { getRetornos } from './retornos';
import { getAgendadosVencidos, isAtrasado, toChaveDia } from './agenda';
import { descreverLembrete, getLembretes } from './lembretes';

export type DestinoAviso =
    | 'tarefas'
    | 'agenda'
    | 'clientes-aguardando'
    | 'clientes-pendentes'
    | 'clientes-interessados'
    | 'clientes-ligar'
    | 'clientes-depois'
    | 'planilhas'
    | 'especialistas';

export type CategoriaAviso = 'agenda' | 'respostas' | 'contatos' | 'pendencias' | 'tarefas';

export const CATEGORIAS_AVISO: { id: CategoriaAviso; label: string }[] = [
    { id: 'tarefas', label: 'Tarefas' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'respostas', label: 'Respostas' },
    { id: 'contatos', label: 'Novos contatos' },
    { id: 'pendencias', label: 'Pendências' },
];

const DIA = 24 * 60 * 60 * 1000;

export type UrgenciaAviso = 'atrasado' | 'hoje' | 'info';

export interface Aviso {
    id: string;
    title: string;
    description: string;
    target: DestinoAviso;
    urgencia: UrgenciaAviso;
    categoria: CategoriaAviso;
    clientes?: Cliente[];
}

const ORDEM_URGENCIA: Record<UrgenciaAviso, number> = { atrasado: 0, hoje: 1, info: 2 };

export const assinaturaDoAviso = ({ title, description, clientes }: Aviso): string =>
    `${title} · ${description}${
        clientes?.length
            ? ` · ${clientes
                  .map((c) => c.id)
                  .sort()
                  .join(',')}`
            : ''
    }`;

export type AvisosLidos = Record<string, string>;

export const isLido = (aviso: Aviso, lidos: AvisosLidos): boolean =>
    lidos[aviso.id] === assinaturaDoAviso(aviso);

export const marcarLidos = (lidos: AvisosLidos, avisos: Aviso[], todos: Aviso[] = avisos): AvisosLidos => {
    const next: AvisosLidos = {};
    todos.forEach((aviso) => {
        if (avisos.includes(aviso)) next[aviso.id] = assinaturaDoAviso(aviso);
        else if (lidos[aviso.id]) next[aviso.id] = lidos[aviso.id];
    });
    return next;
};

export const parseAvisosLidos = (saved: string | null): AvisosLidos => {
    try {
        const value: unknown = saved ? JSON.parse(saved) : {};
        if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
        return Object.fromEntries(
            Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
        );
    } catch {
        return {};
    }
};

export const contadorDoSino = (count: number): string => (count > 9 ? '9+' : String(count));

export const buildAvisos = (
    clientes: Cliente[],
    configuracoes: ConfiguracoesAvisos,
    isPlanilhaConectada: boolean,
    now: Date = new Date(),
    tasks: Task[] = [],
): Aviso[] => {
    const notifications: Aviso[] = [];
    const today = toChaveDia(now);
    if (configuracoes.pendingEnabled) {
        for (const task of tasks) {
            if (task.done || task.archived || !/^\d{4}-\d{2}-\d{2}$/.test(task.date) || task.date > today)
                continue;
            const late = task.date < today;
            notifications.push({
                id: `task:${task.id}`,
                title: task.title,
                description: `${late ? 'Tarefa atrasada' : 'Tarefa para hoje'} · ${task.date.split('-').reverse().join('/')}`,
                target: 'tarefas',
                urgencia: late ? 'atrasado' : 'hoje',
                categoria: 'tarefas',
            });
        }
    }

    const lembretes = getLembretes(clientes, configuracoes.reminderMinutes, now);
    if (lembretes.length) {
        notifications.push({
            id: 'soon',
            title: descreverLembrete(lembretes[0]),
            description:
                lembretes.length > 1
                    ? `E mais ${pluralize(lembretes.length - 1, 'retorno', 'retornos')} em seguida.`
                    : 'Abra a ficha para lembrar o que foi combinado.',
            target: 'agenda',
            urgencia: 'atrasado',
            categoria: 'agenda',
            clientes: lembretes.map(({ cliente }) => cliente),
        });
    }

    const agendados = getAgendadosVencidos(clientes, now);
    if (configuracoes.scheduledEnabled !== false && agendados.length) {
        const late = agendados.filter((cliente) => isAtrasado(cliente, now)).length;
        const names = agendados.slice(0, 3).map(({ name }) => name);
        const others = agendados.length - names.length;
        notifications.push({
            id: 'scheduled',
            title: `${pluralize(agendados.length, 'retorno agendado', 'retornos agendados')} para hoje`,
            description: [
                late > 0 && `${pluralize(late, 'atrasado', 'atrasados')}.`,
                `${names.join(', ')}${others > 0 ? ` e mais ${others}` : ''}.`,
            ]
                .filter(Boolean)
                .join(' '),
            target: 'agenda',
            urgencia: late > 0 ? 'atrasado' : 'hoje',
            categoria: 'agenda',
            clientes: [...agendados].sort(
                (a, b) =>
                    Number(isAtrasado(b, now)) - Number(isAtrasado(a, now)) ||
                    (a.followUpTime ?? '99').localeCompare(b.followUpTime ?? '99'),
            ),
        });
    }

    if (configuracoes.followUpEnabled) {
        const followUps = getRetornos(clientes, configuracoes, now).filter(
            ({ nextFollowUpAt }) => !nextFollowUpAt,
        );
        if (followUps.length) {
            notifications.push({
                id: 'follow-up',
                title: `${pluralize(followUps.length, 'cliente')} sem resposta`,
                description: `Proposta enviada há ${configuracoes.followUpDays} dias ou mais. Que tal um novo contato?`,
                target: 'clientes-aguardando',
                urgencia: 'hoje',
                categoria: 'pendencias',
            });
        }

        const toCall = clientes.filter((cliente) => precisaLigar(cliente, now)).length;
        if (toCall) {
            notifications.push({
                id: 'call',
                title: `${pluralize(toCall, 'cliente')} para ligar`,
                description: 'Sem WhatsApp e sem e-mail que funcione. Só resta o telefone.',
                target: 'clientes-ligar',
                urgencia: 'hoje',
                categoria: 'pendencias',
            });
        }
    }

    if (configuracoes.responsesEnabled) {
        const semResposta = new Set(
            configuracoes.followUpEnabled
                ? getRetornos(clientes, configuracoes, now).map(({ id }) => id)
                : [],
        );
        const depois = clientes.filter(
            ({ id, response, nextFollowUpAt, status }) =>
                response === CONTATO_DEPOIS &&
                !nextFollowUpAt &&
                !semResposta.has(id) &&
                status !== 'Não deseja contato',
        );
        if (depois.length) {
            notifications.push({
                id: 'ask-later',
                title: `${pluralize(depois.length, 'cliente pediu', 'clientes pediram')} contato depois`,
                description: 'Ainda sem dia marcado. Combine a data do retorno para não esquecer.',
                target: 'clientes-depois',
                urgencia: 'hoje',
                categoria: 'respostas',
                clientes: depois,
            });
        }
    }

    const pendentes = clientes.filter(({ status }) => status === 'Pendente');
    const novos = pendentes.filter(({ createdAt }) => now.getTime() - Date.parse(createdAt) < DIA);

    if (configuracoes.newContactsEnabled && novos.length) {
        notifications.push({
            id: 'new-contacts',
            title: pluralize(novos.length, 'cliente novo', 'clientes novos'),
            description: 'Chegaram nas últimas 24 horas e esperam o primeiro contato.',
            target: 'clientes-pendentes',
            urgencia: 'hoje',
            categoria: 'contatos',
        });
    }

    if (configuracoes.pendingEnabled) {
        const pending = pendentes.length - (configuracoes.newContactsEnabled ? novos.length : 0);
        if (pending > 0) {
            notifications.push({
                id: 'pending',
                title: pluralize(pending, 'cliente pendente', 'clientes pendentes'),
                description: 'Importados e ainda não contatados.',
                target: 'clientes-pendentes',
                urgencia: 'info',
                categoria: 'contatos',
            });
        }
    }

    if (configuracoes.interestedEnabled) {
        const interessados = clientes.filter(
            (c) =>
                c.response === 'Interessado' &&
                !['Não deseja contato', 'Sem contato', 'Lead não qualificado'].includes(c.status),
        );
        const interested = interessados.length;
        if (interested) {
            notifications.push({
                id: 'interested',
                title: `${pluralize(interested, 'cliente interessado', 'clientes interessados')} sem encaminhamento`,
                description: 'Passe para o especialista e marque “Encaminhado ao especialista”.',
                target: 'clientes-interessados',
                clientes: interessados,
                urgencia: 'hoje',
                categoria: 'respostas',
            });
        }
    }

    if (configuracoes.specialistReviewEnabled) {
        const revisar = clientes.filter(
            (c) =>
                c.response === 'Encaminhado ao especialista' &&
                !['Não deseja contato', 'Sem contato', 'Lead não qualificado'].includes(c.status) &&
                !c.nextFollowUpAt,
        );
        if (revisar.length)
            notifications.push({
                id: 'specialist-review',
                title: `${pluralize(revisar.length, 'cliente')} sem retorno agendado`,
                description: 'Revise o acompanhamento com o especialista e agende um retorno, se necessário.',
                target: 'especialistas',
                urgencia: 'info',
                categoria: 'pendencias',
                clientes: revisar,
            });
    }

    if (configuracoes.spreadsheetEnabled && !isPlanilhaConectada && clientes.length) {
        notifications.push({
            id: 'spreadsheet',
            title: 'Planilha de controle desconectada',
            description: 'Os cadastros estão só neste navegador. Conecte a planilha do Excel.',
            target: 'planilhas',
            urgencia: 'info',
            categoria: 'pendencias',
        });
    }

    return notifications
        .map((aviso, index) => ({ aviso, index }))
        .sort(
            (a, b) =>
                ORDEM_URGENCIA[a.aviso.urgencia] - ORDEM_URGENCIA[b.aviso.urgencia] || a.index - b.index,
        )
        .map(({ aviso }) => aviso);
};

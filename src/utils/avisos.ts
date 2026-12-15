import { CONTATO_DEPOIS, type Cliente } from '../types/cliente';
import type { ConfiguracoesAvisos } from '../types/configuracoes';
import { pluralize } from './format';
import { precisaLigar } from './ligacoes';
import { getRetornos } from './retornos';
import { getAgendadosVencidos, isAtrasado } from './agenda';
import { descreverLembrete, getLembretes } from './lembretes';

export type DestinoAviso =
    | 'agenda'
    | 'clientes-aguardando'
    | 'clientes-pendentes'
    | 'clientes-interessados'
    | 'clientes-ligar'
    | 'clientes-depois'
    | 'planilhas';

export type CategoriaAviso = 'agenda' | 'respostas' | 'contatos' | 'pendencias';

export const CATEGORIAS_AVISO: { id: CategoriaAviso; label: string }[] = [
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

export const assinaturaDoAviso = ({ title, description }: Aviso): string => `${title} · ${description}`;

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
): Aviso[] => {
    const notifications: Aviso[] = [];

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
    if (agendados.length) {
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
        const interested = clientes.filter(({ response }) => response === 'Interessado').length;
        if (interested) {
            notifications.push({
                id: 'interested',
                title: `${pluralize(interested, 'cliente interessado', 'clientes interessados')} sem encaminhamento`,
                description: 'Passe para o especialista e marque “Encaminhado ao especialista”.',
                target: 'clientes-interessados',
                urgencia: 'hoje',
                categoria: 'respostas',
            });
        }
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

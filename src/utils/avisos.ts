import type { Cliente } from '../types/cliente';
import type { ConfiguracoesAvisos } from '../types/configuracoes';
import { pluralize } from './format';
import { precisaLigar } from './ligacoes';
import { getRetornos } from './retornos';
import { getAgendadosVencidos, isAtrasado } from './agenda';

export type DestinoAviso =
    | 'agenda'
    | 'clientes-aguardando'
    | 'clientes-pendentes'
    | 'clientes-interessados'
    | 'clientes-ligar'
    | 'planilhas';

export type UrgenciaAviso = 'atrasado' | 'hoje' | 'info';

export interface Aviso {
    id: string;
    title: string;
    description: string;
    target: DestinoAviso;
    urgencia: UrgenciaAviso;
    clientes?: Cliente[];
}

const ORDEM_URGENCIA: Record<UrgenciaAviso, number> = { atrasado: 0, hoje: 1, info: 2 };

/** Muda quando o aviso muda (outro número, outros nomes): um aviso lido volta a ficar "não lido". */
export const assinaturaDoAviso = ({ title, description }: Aviso): string => `${title} · ${description}`;

/** Avisos lidos: o id de cada um com a assinatura de quando foi lido. */
export type AvisosLidos = Record<string, string>;

export const isLido = (aviso: Aviso, lidos: AvisosLidos): boolean =>
    lidos[aviso.id] === assinaturaDoAviso(aviso);

/** Marca como lidos e esquece os que já não existem, para o registro não crescer à toa. */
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

    // Retornos com dia marcado avisam sempre: foi a própria pessoa que pediu para lembrar.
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
            clientes: [...agendados].sort(
                (a, b) =>
                    Number(isAtrasado(b, now)) - Number(isAtrasado(a, now)) ||
                    (a.followUpTime ?? '99').localeCompare(b.followUpTime ?? '99'),
            ),
        });
    }

    if (configuracoes.followUpEnabled) {
        // Quem tem dia marcado já aparece no aviso da agenda.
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
            });
        }
    }

    if (configuracoes.pendingEnabled) {
        const pending = clientes.filter(({ status }) => status === 'Pendente').length;
        if (pending) {
            notifications.push({
                id: 'pending',
                title: pluralize(pending, 'cliente pendente', 'clientes pendentes'),
                description: 'Importados e ainda não contatados.',
                target: 'clientes-pendentes',
                urgencia: 'info',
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

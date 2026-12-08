import type { Cliente } from '../types/cliente';
import type { ConfiguracoesAvisos } from '../types/configuracoes';
import { pluralize } from './format';
import { precisaLigar } from './ligacoes';
import { getRetornos } from './retornos';

export type DestinoAviso =
    'clientes-aguardando' | 'clientes-pendentes' | 'clientes-interessados' | 'clientes-ligar' | 'planilhas';

export interface Aviso {
    id: string;
    title: string;
    description: string;
    target: DestinoAviso;
}

export const buildAvisos = (
    clientes: Cliente[],
    configuracoes: ConfiguracoesAvisos,
    isPlanilhaConectada: boolean,
    now: Date = new Date(),
): Aviso[] => {
    const notifications: Aviso[] = [];

    if (configuracoes.followUpEnabled) {
        const followUps = getRetornos(clientes, configuracoes, now);
        if (followUps.length) {
            notifications.push({
                id: 'follow-up',
                title: `${pluralize(followUps.length, 'cliente')} sem resposta`,
                description: `Proposta enviada há ${configuracoes.followUpDays} dias ou mais. Que tal um novo contato?`,
                target: 'clientes-aguardando',
            });
        }

        const toCall = clientes.filter((cliente) => precisaLigar(cliente, now)).length;
        if (toCall) {
            notifications.push({
                id: 'call',
                title: `${pluralize(toCall, 'cliente')} para ligar`,
                description: 'Sem WhatsApp e sem e-mail que funcione. Só resta o telefone.',
                target: 'clientes-ligar',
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
            });
        }
    }

    if (configuracoes.spreadsheetEnabled && !isPlanilhaConectada && clientes.length) {
        notifications.push({
            id: 'spreadsheet',
            title: 'Planilha de controle desconectada',
            description: 'Os cadastros estão só neste navegador. Conecte a planilha do Excel.',
            target: 'planilhas',
        });
    }

    return notifications;
};

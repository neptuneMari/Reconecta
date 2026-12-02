import type { ContactRecord } from '../types/contact';
import type { NotificationSettings } from '../types/settings';
import { pluralize } from './format';
import { getFollowUps } from './followUps';

export type NotificationTarget =
    'clientes-aguardando' | 'clientes-pendentes' | 'clientes-interessados' | 'planilhas';

export interface AppNotification {
    id: string;
    title: string;
    description: string;
    target: NotificationTarget;
}

export const buildNotifications = (
    records: ContactRecord[],
    settings: NotificationSettings,
    isSpreadsheetConnected: boolean,
    now: Date = new Date(),
): AppNotification[] => {
    const notifications: AppNotification[] = [];

    if (settings.followUpEnabled) {
        const followUps = getFollowUps(records, settings, now);
        if (followUps.length) {
            notifications.push({
                id: 'follow-up',
                title: `${pluralize(followUps.length, 'cliente')} sem resposta`,
                description: `Proposta enviada há ${settings.followUpDays} dias ou mais. Que tal um novo contato?`,
                target: 'clientes-aguardando',
            });
        }
    }

    if (settings.pendingEnabled) {
        const pending = records.filter(({ status }) => status === 'Pendente').length;
        if (pending) {
            notifications.push({
                id: 'pending',
                title: pluralize(pending, 'cliente pendente', 'clientes pendentes'),
                description: 'Importados e ainda não contatados.',
                target: 'clientes-pendentes',
            });
        }
    }

    if (settings.interestedEnabled) {
        const interested = records.filter(({ response }) => response === 'Interessado').length;
        if (interested) {
            notifications.push({
                id: 'interested',
                title: `${pluralize(interested, 'cliente interessado', 'clientes interessados')} sem encaminhamento`,
                description: 'Passe para o especialista e marque “Encaminhado ao especialista”.',
                target: 'clientes-interessados',
            });
        }
    }

    if (settings.spreadsheetEnabled && !isSpreadsheetConnected && records.length) {
        notifications.push({
            id: 'spreadsheet',
            title: 'Planilha de controle desconectada',
            description: 'Os cadastros estão só neste navegador. Conecte a planilha do Excel.',
            target: 'planilhas',
        });
    }

    return notifications;
};

import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../config';
import { makeRecord } from '../test/factories';
import { buildNotifications } from './notifications';

const now = new Date(2026, 11, 10, 12);
const oldProposal = {
    history: [
        { id: '1', type: 'whatsapp' as const, date: new Date(2026, 11, 1).toISOString(), description: '' },
    ],
};

describe('buildNotifications', () => {
    const records = [makeRecord(oldProposal), makeRecord({ status: 'Pendente', response: undefined })];

    it('avisa sobre follow-up, pendentes e planilha desconectada', () => {
        const ids = buildNotifications(records, DEFAULT_SETTINGS.notifications, false, now).map(
            ({ id }) => id,
        );
        expect(ids).toEqual(['follow-up', 'pending', 'spreadsheet']);
    });

    it('respeita as preferências desligadas', () => {
        const settings = {
            ...DEFAULT_SETTINGS.notifications,
            followUpEnabled: false,
            spreadsheetEnabled: false,
        };
        expect(buildNotifications(records, settings, false, now).map(({ id }) => id)).toEqual(['pending']);
    });
});

describe('interessados sem encaminhamento', () => {
    it('avisa quando há interessados e some quando a opção está desligada', () => {
        const records = [makeRecord({ response: 'Interessado' }), makeRecord({ response: 'Interessado' })];
        const [notice] = buildNotifications(records, DEFAULT_SETTINGS.notifications, true, now);

        expect(notice).toMatchObject({ id: 'interested', target: 'clientes-interessados' });
        expect(notice.title).toBe('2 clientes interessados sem encaminhamento');

        const off = { ...DEFAULT_SETTINGS.notifications, interestedEnabled: false };
        expect(buildNotifications(records, off, true, now)).toEqual([]);
    });
});

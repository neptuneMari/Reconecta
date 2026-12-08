import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import { makeCliente } from '../test/factories';
import { buildAvisos } from './avisos';

const now = new Date(2026, 11, 10, 12);
const oldProposal = {
    history: [
        { id: '1', type: 'whatsapp' as const, date: new Date(2026, 11, 1).toISOString(), description: '' },
    ],
};

describe('buildAvisos', () => {
    const clientes = [makeCliente(oldProposal), makeCliente({ status: 'Pendente', response: undefined })];

    it('avisa sobre follow-up, pendentes e planilha desconectada', () => {
        const ids = buildAvisos(clientes, CONFIGURACOES_PADRAO.notifications, false, now).map(({ id }) => id);
        expect(ids).toEqual(['follow-up', 'pending', 'spreadsheet']);
    });

    it('respeita as preferências desligadas', () => {
        const configuracoes = {
            ...CONFIGURACOES_PADRAO.notifications,
            followUpEnabled: false,
            spreadsheetEnabled: false,
        };
        expect(buildAvisos(clientes, configuracoes, false, now).map(({ id }) => id)).toEqual(['pending']);
    });
});

describe('interessados sem encaminhamento', () => {
    it('avisa quando há interessados e some quando a opção está desligada', () => {
        const clientes = [makeCliente({ response: 'Interessado' }), makeCliente({ response: 'Interessado' })];
        const [notice] = buildAvisos(clientes, CONFIGURACOES_PADRAO.notifications, true, now);

        expect(notice).toMatchObject({ id: 'interested', target: 'clientes-interessados' });
        expect(notice.title).toBe('2 clientes interessados sem encaminhamento');

        const off = { ...CONFIGURACOES_PADRAO.notifications, interestedEnabled: false };
        expect(buildAvisos(clientes, off, true, now)).toEqual([]);
    });
});

describe('clientes para ligar', () => {
    it('avisa quando só resta o telefone e leva para a lista "Para ligar"', () => {
        const clientes = [
            makeCliente({ phone: '5511980110866', response: 'Não recebe e-mail', history: [] }),
        ];
        const [notice] = buildAvisos(clientes, CONFIGURACOES_PADRAO.notifications, true, now);
        expect(notice).toMatchObject({ id: 'call', target: 'clientes-ligar', title: '1 cliente para ligar' });

        const off = { ...CONFIGURACOES_PADRAO.notifications, followUpEnabled: false };
        expect(buildAvisos(clientes, off, true, now)).toEqual([]);
    });
});

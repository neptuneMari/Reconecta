import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import { makeCliente } from '../test/factories';
import {
    assinaturaDoAviso,
    buildAvisos,
    contadorDoSino,
    isLido,
    marcarLidos,
    parseAvisosLidos,
} from './avisos';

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

describe('retornos agendados', () => {
    const pediu = (name: string, day: number, note?: string) =>
        makeCliente({
            name,
            response: 'Pediu para entrar em contato depois',
            nextFollowUpAt: new Date(2026, 11, day).toISOString(),
            followUpNote: note,
            ...oldProposal,
        });

    it('avisa os agendados de hoje e os atrasados, mesmo com o follow-up desligado', () => {
        const clientes = [pediu('Ana', 10), pediu('Bruno', 8), pediu('Carla', 20)];
        const off = { ...CONFIGURACOES_PADRAO.notifications, followUpEnabled: false };
        const [notice] = buildAvisos(clientes, off, true, now);

        expect(notice).toMatchObject({ id: 'scheduled', target: 'agenda' });
        expect(notice.title).toBe('2 retornos agendados para hoje');
        expect(notice.description).toBe('1 atrasado. Bruno, Ana.');
    });

    it('quem tem dia marcado não conta de novo no aviso de sem resposta', () => {
        const ids = buildAvisos([pediu('Ana', 9)], CONFIGURACOES_PADRAO.notifications, true, now).map(
            ({ id }) => id,
        );
        expect(ids).toEqual(['scheduled']);
    });
});

describe('central de notificações', () => {
    const pediu = (name: string, day: number, time?: string) =>
        makeCliente({
            name,
            response: 'Pediu para entrar em contato depois',
            nextFollowUpAt: new Date(2026, 11, day).toISOString(),
            followUpTime: time,
            ...oldProposal,
        });

    it('ordena por urgência e por horário', () => {
        const clientes = [
            makeCliente({ status: 'Pendente', response: undefined }),
            pediu('Ana', 10, '15:00'),
            pediu('Bruno', 10, '09:00'),
            pediu('Carla', 8),
        ];
        const avisos = buildAvisos(clientes, CONFIGURACOES_PADRAO.notifications, true, now);

        expect(avisos.map(({ id, urgencia }) => `${id}:${urgencia}`)).toEqual([
            'scheduled:atrasado',
            'pending:info',
        ]);
        expect(avisos[0].clientes?.map(({ name }) => name)).toEqual(['Carla', 'Bruno', 'Ana']);
    });

    it('lido continua lido até o aviso mudar', () => {
        const [aviso] = buildAvisos([pediu('Ana', 10)], CONFIGURACOES_PADRAO.notifications, true, now);
        const lidos = marcarLidos({}, [aviso]);
        expect(isLido(aviso, lidos)).toBe(true);

        const [mudou] = buildAvisos(
            [pediu('Ana', 10), pediu('Bruno', 10)],
            CONFIGURACOES_PADRAO.notifications,
            true,
            now,
        );
        expect(isLido(mudou, lidos)).toBe(false);
    });

    it('marcar um aviso mantém os outros lidos e esquece os que sumiram', () => {
        const lidos = { scheduled: 'x', velho: 'y' };
        const [aviso, outro] = buildAvisos(
            [pediu('Ana', 10), makeCliente({ status: 'Pendente', response: undefined })],
            CONFIGURACOES_PADRAO.notifications,
            true,
            now,
        );
        expect(marcarLidos(lidos, [outro], [aviso, outro])).toEqual({
            scheduled: 'x',
            [outro.id]: assinaturaDoAviso(outro),
        });
    });

    it('lê o registro salvo com segurança e mostra 9+ no sino', () => {
        expect(parseAvisosLidos('{"a":"1","b":2}')).toEqual({ a: '1' });
        expect(parseAvisosLidos('[1]')).toEqual({});
        expect(parseAvisosLidos('quebrado')).toEqual({});
        expect(parseAvisosLidos(null)).toEqual({});
        expect(contadorDoSino(3)).toBe('3');
        expect(contadorDoSino(9)).toBe('9');
        expect(contadorDoSino(12)).toBe('9+');
    });
});

describe('novos contatos e pedidos de contato depois', () => {
    const config = { ...CONFIGURACOES_PADRAO.notifications, followUpEnabled: false };

    it('separa os clientes que chegaram nas últimas 24 horas dos pendentes antigos', () => {
        const clientes = [
            makeCliente({ status: 'Pendente', createdAt: new Date(2026, 11, 10, 9).toISOString() }),
            makeCliente({ status: 'Pendente', createdAt: new Date(2026, 11, 1).toISOString() }),
            makeCliente({ status: 'Pendente', createdAt: new Date(2026, 11, 2).toISOString() }),
        ];
        const avisos = buildAvisos(clientes, config, true, now);
        expect(avisos.map(({ id, title, categoria }) => [id, title, categoria])).toEqual([
            ['new-contacts', '1 cliente novo', 'contatos'],
            ['pending', '2 clientes pendentes', 'contatos'],
        ]);
        expect(
            buildAvisos(clientes, { ...config, newContactsEnabled: false }, true, now).map(
                ({ title }) => title,
            ),
        ).toEqual(['3 clientes pendentes']);
    });

    it('avisa quem pediu contato depois e ainda não tem dia marcado', () => {
        const semDia = makeCliente({ name: 'Ana', response: 'Pediu para entrar em contato depois' });
        const comDia = makeCliente({
            name: 'Bia',
            response: 'Pediu para entrar em contato depois',
            nextFollowUpAt: new Date(2026, 11, 20).toISOString(),
        });
        const [aviso] = buildAvisos([semDia, comDia], config, true, now);
        expect(aviso).toMatchObject({
            id: 'ask-later',
            title: '1 cliente pediu contato depois',
            target: 'clientes-depois',
            categoria: 'respostas',
        });
        expect(aviso.clientes?.map(({ name }) => name)).toEqual(['Ana']);
        expect(buildAvisos([semDia], { ...config, responsesEnabled: false }, true, now)).toEqual([]);
    });
});

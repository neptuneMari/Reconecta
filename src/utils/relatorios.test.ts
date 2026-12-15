import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente } from '../types/cliente';
import { countRetornos, getFilaRetornos, getRetornos, hasProposta } from './retornos';
import {
    buildDailySeries,
    buildIndicadoresOperacionais,
    buildResumo,
    compararResumos,
    descreverEspera,
    getAtividadesRecentes,
    getPresetRange,
    getSemResposta,
    toCumulative,
} from './relatorios';

const event = (type: EventoCliente['type'], date: Date): EventoCliente => ({
    id: crypto.randomUUID(),
    type,
    date: date.toISOString(),
    description: type,
});

const now = new Date(2026, 11, 10, 12);
const rules = (followUpDays: number, maxFollowUps = 2) => ({ followUpDays, maxFollowUps });
const day = (d: number) => new Date(2026, 11, d, 10);

const clientes = [
    makeCliente({
        response: 'Encaminhado ao especialista',
        history: [event('cadastro', day(2)), event('whatsapp', day(2)), event('resposta', day(3))],
    }),
    makeCliente({
        response: 'Aguardando resposta',
        history: [event('cadastro', day(5)), event('email', day(5))],
    }),
    makeCliente({
        status: 'Sem contato',
        response: undefined,
        history: [event('cadastro', day(9)), event('sem-contato', day(9))],
    }),
    makeCliente({
        response: 'Interessado',
        history: [event('importacao', day(1)), event('whatsapp', day(9)), event('resposta', day(10))],
    }),
];

describe('buildResumo', () => {
    it('calcula envios, respostas e conversão no período', () => {
        const summary = buildResumo(clientes, getPresetRange('30d', clientes, now));

        expect(summary).toMatchObject({
            novosClientes: 4,
            proposalsSent: 3,
            clientesComProposta: 3,
            responded: 2,
            notResponded: 1,
            responseRate: 67,
        });
        expect(summary.byChannel).toEqual({ whatsapp: 2, email: 1, noContact: 1, optOut: 0 });
    });

    it('respeita o período escolhido', () => {
        const lastWeek = buildResumo(clientes, { start: day(6), end: now });
        expect(lastWeek.novosClientes).toBe(1);
        expect(lastWeek.proposalsSent).toBe(1);
    });
});

describe('buildDailySeries', () => {
    it('cria um ponto por dia, com zeros nos dias sem movimento', () => {
        const series = buildDailySeries(clientes, {
            start: new Date(2026, 11, 1),
            end: new Date(2026, 11, 10, 23),
        });

        expect(series.labels).toHaveLength(10);
        expect(series.labels[0]).toBe('01/12');
        expect(series.clientes).toEqual([1, 1, 0, 0, 1, 0, 0, 0, 1, 0]);
        expect(series.proposals[1]).toBe(1);
        expect(series.responses[9]).toBe(1);
    });
});

describe('getRetornos', () => {
    it('lista quem está sem resposta há N dias ou mais', () => {
        expect(getRetornos(clientes, rules(3), now)).toHaveLength(1);
        expect(getRetornos(clientes, rules(7), now)).toHaveLength(0);
    });

    it('tira quem já recebeu o máximo de retornos', () => {
        const insisted = makeCliente({
            response: 'Aguardando resposta',
            history: [event('cadastro', day(1)), event('whatsapp', day(1)), event('whatsapp', day(4))],
        });
        expect(getRetornos([insisted], rules(3, 2), now)).toHaveLength(1);
        expect(getRetornos([insisted], rules(3, 1), now)).toHaveLength(0);
    });

    it('volta na data marcada ou após o prazo', () => {
        const pediu = makeCliente({
            response: 'Pediu para entrar em contato depois',
            history: [event('whatsapp', day(1)), event('resposta', day(8))],
        });
        const comData = { ...pediu, nextFollowUpAt: new Date(2026, 11, 9).toISOString() };

        expect(getRetornos([pediu], rules(3), now)).toHaveLength(0);
        expect(getRetornos([pediu], rules(2), now)).toHaveLength(1);
        expect(getRetornos([comData], rules(30), now)).toHaveLength(1);
    });

    it('respeita o agendamento manual em vez do prazo padrão', () => {
        const scheduled = makeCliente({
            response: 'Aguardando resposta',
            nextFollowUpAt: new Date(2026, 11, 11).toISOString(),
            history: [event('cadastro', day(9)), event('whatsapp', day(9))],
        });
        const due = { ...scheduled, nextFollowUpAt: new Date(2026, 11, 9).toISOString() };

        expect(getRetornos([scheduled], rules(1), now)).toHaveLength(0);
        expect(getRetornos([due], rules(30), now)).toHaveLength(1);
    });
});

describe('countRetornos', () => {
    it('conta as propostas seguidas', () => {
        const history = [
            event('whatsapp', day(1)),
            event('whatsapp', day(3)),
            event('resposta', day(4)),
            event('email', day(6)),
        ];
        expect(countRetornos(makeCliente({ history: history.slice(0, 1) }))).toBe(0);
        expect(countRetornos(makeCliente({ history: history.slice(0, 2) }))).toBe(1);
        expect(countRetornos(makeCliente({ history }))).toBe(1);
    });
});

describe('getAtividadesRecentes', () => {
    it('ordena todos os eventos do mais recente para o mais antigo', () => {
        const activity = getAtividadesRecentes(clientes, 3);
        expect(activity.map(({ type }) => type)).toEqual(['resposta', 'cadastro', 'sem-contato']);
    });
});

describe('toCumulative', () => {
    it('soma os valores ao longo do período', () => {
        expect(toCumulative([1, 0, 2, 0])).toEqual([1, 1, 3, 3]);
    });

    describe('buildIndicadoresOperacionais', () => {
        it('resume a taxa por categoria', () => {
            const cliente = makeCliente({
                response: 'Encaminhado ao especialista',
                specialist: 'Carlos',
                responsible: 'Mariana',
                history: [
                    {
                        ...event('whatsapp', new Date(2026, 11, 8, 10)),
                        messageCategory: 'Retorno',
                    },
                    {
                        ...event('resposta', new Date(2026, 11, 9, 14)),
                        description: 'Resposta registrada: Encaminhado ao especialista',
                    },
                ],
            });
            const insights = buildIndicadoresOperacionais([cliente], {
                start: new Date(2026, 11, 1),
                end: new Date(2026, 11, 10, 23),
            });

            expect(insights.channels).toEqual([{ channel: 'WhatsApp', sent: 1, responded: 1, rate: 100 }]);
            expect(insights.messageTypes[0].name).toBe('Retorno');
            expect(insights.specialists).toEqual([{ name: 'Carlos', forwarded: 1 }]);
            expect(insights.responsibles).toEqual([{ name: 'Mariana', clientes: 1 }]);
            expect(insights.responseWeekdays[0].name).toBe('Quarta');
            expect(insights.bestResponseHour).toBe(14);
            expect(insights.responseHeatmap[3][14]).toBe(1);
            expect(insights.responseHeatmap.flat().reduce((sum, value) => sum + value, 0)).toBe(1);
        });
    });
});

describe('getFilaRetornos', () => {
    const waiting = (id: string, proposalDay: number, overrides = {}) =>
        makeCliente({
            id,
            response: 'Aguardando resposta',
            history: [event('cadastro', day(1)), event('whatsapp', day(proposalDay))],
            ...overrides,
        });

    it('ordena por quem espera há mais tempo e tira pulados e bloqueados', () => {
        const queue = getFilaRetornos(
            [
                waiting('recente', 6),
                waiting('antigo', 2),
                waiting('pulado', 1),
                waiting('bloqueado', 1, { status: 'Não deseja contato' }),
            ],
            rules(3),
            new Set(['pulado']),
            now,
        );

        expect(queue.map(({ id }) => id)).toEqual(['antigo', 'recente']);
    });
});

describe('hasProposta', () => {
    it('é verdadeiro só para quem já recebeu WhatsApp ou e-mail', () => {
        expect(hasProposta(clientes[1])).toBe(true);
        expect(hasProposta(clientes[2])).toBe(false);
        expect(hasProposta(undefined)).toBe(false);
    });
});

describe('getSemResposta', () => {
    const range = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 31, 23, 59, 59) };
    const proposal = (date: string) => ({
        id: date,
        date,
        type: 'whatsapp' as const,
        description: 'Proposta',
    });

    it('lista quem aguarda resposta no período', () => {
        const recent = makeCliente({ name: 'Recente', history: [proposal('2026-12-20T10:00:00.000Z')] });
        const older = makeCliente({ name: 'Antigo', history: [proposal('2026-12-05T10:00:00.000Z')] });
        const answered = makeCliente({
            name: 'Respondeu',
            response: 'Interessado',
            history: [proposal('2026-12-06T10:00:00.000Z')],
        });
        const outOfRange = makeCliente({ name: 'Fora', history: [proposal('2026-10-01T10:00:00.000Z')] });

        const result = getSemResposta([recent, older, answered, outOfRange], range);

        expect(result.map(({ cliente }) => cliente.name)).toEqual(['Antigo', 'Recente']);
        expect(result[0].lastProposalAt).toBe('2026-12-05T10:00:00.000Z');
    });
});

describe('medidas do relatório', () => {
    const evento = (type: EventoCliente['type'], date: string, description = ''): EventoCliente => ({
        id: `${type}-${date}`,
        type,
        date: new Date(date).toISOString(),
        description,
    });

    const range = (start: string, end: string) => ({ start: new Date(start), end: new Date(end) });

    const clientes = [
        makeCliente({
            response: 'Interessado',
            history: [
                evento('whatsapp', '2026-12-01T10:00:00'),
                evento('whatsapp', '2026-12-03T10:00:00'),
                evento('resposta', '2026-12-03T12:00:00', 'Resposta registrada: Interessado'),
                evento('ligacao', '2026-12-04T09:00:00', 'Ligação: atendeu'),
            ],
        }),
        makeCliente({
            response: 'Não interessado',
            history: [
                evento('email', '2026-12-02T10:00:00'),
                evento('resposta', '2026-12-03T10:00:00', 'Resposta registrada: Não interessado'),
            ],
        }),
    ];

    it('conta contatos, ligações, interessados e o tempo médio desde a última mensagem', () => {
        const resumo = buildResumo(clientes, range('2026-12-01T00:00:00', '2026-12-10T23:59:59'));
        expect(resumo).toMatchObject({
            contatosRealizados: 4,
            ligacoes: 1,
            interessados: 1,
            naoInteressados: 1,
        });
        expect(resumo.tempoMedioResposta).toBe(13 * 60 * 60 * 1000);
        expect(descreverEspera(resumo.tempoMedioResposta)).toBe('13 h');
    });

    it('compara com o período anterior e diz se melhorou', () => {
        const atual = buildResumo(clientes, range('2026-12-01T00:00:00', '2026-12-10T23:59:59'));
        const anterior = buildResumo(clientes, range('2026-11-21T00:00:00', '2026-11-30T23:59:59'));
        const linhas = Object.fromEntries(
            compararResumos(atual, anterior).map((linha) => [linha.label, linha]),
        );
        expect(linhas['Contatos realizados']).toMatchObject({
            atual: '4',
            anterior: '0',
            variacao: 'novo',
            tom: 'melhor',
        });
        expect(linhas['Não interessados'].tom).toBe('pior');
        expect(linhas['Tempo médio de resposta']).toMatchObject({
            atual: '13 h',
            anterior: '—',
            variacao: '—',
        });

        const menos = compararResumos(anterior, atual);
        expect(Object.fromEntries(menos.map((l) => [l.label, l.variacao]))['Contatos realizados']).toBe(
            '-100%',
        );
    });
});

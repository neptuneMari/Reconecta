import { describe, expect, it } from 'vitest';
import { makeRecord } from '../test/factories';
import type { ContactEvent } from '../types/contact';
import { countFollowUps, getFollowUpQueue, getFollowUps, hasReceivedProposal } from './followUps';
import {
    buildDailySeries,
    buildOperationalInsights,
    buildSummary,
    getNotResponded,
    getPresetRange,
    getRecentActivity,
    toCumulative,
} from './reports';

const event = (type: ContactEvent['type'], date: Date): ContactEvent => ({
    id: crypto.randomUUID(),
    type,
    date: date.toISOString(),
    description: type,
});

const now = new Date(2026, 11, 10, 12);
const rules = (followUpDays: number, maxFollowUps = 2) => ({ followUpDays, maxFollowUps });
const day = (d: number) => new Date(2026, 11, d, 10);

const records = [
    makeRecord({
        response: 'Encaminhado ao especialista',
        history: [event('cadastro', day(2)), event('whatsapp', day(2)), event('resposta', day(3))],
    }),
    makeRecord({
        response: 'Aguardando resposta',
        history: [event('cadastro', day(5)), event('email', day(5))],
    }),
    makeRecord({
        status: 'Sem contato',
        response: undefined,
        history: [event('cadastro', day(9)), event('sem-contato', day(9))],
    }),
    makeRecord({
        response: 'Interessado',
        history: [event('importacao', day(1)), event('whatsapp', day(9)), event('resposta', day(10))],
    }),
];

describe('buildSummary', () => {
    it('calcula envios, respostas e conversão no período', () => {
        const summary = buildSummary(records, getPresetRange('30d', records, now));

        expect(summary).toMatchObject({
            newClients: 4,
            proposalsSent: 3,
            clientsWithProposal: 3,
            responded: 2,
            notResponded: 1,
            responseRate: 67,
        });
        expect(summary.byChannel).toEqual({ whatsapp: 2, email: 1, noContact: 1, optOut: 0 });
    });

    it('respeita o período escolhido', () => {
        const lastWeek = buildSummary(records, { start: day(6), end: now });
        expect(lastWeek.newClients).toBe(1);
        expect(lastWeek.proposalsSent).toBe(1);
    });
});

describe('buildDailySeries', () => {
    it('cria um ponto por dia, com zeros nos dias sem movimento', () => {
        const series = buildDailySeries(records, {
            start: new Date(2026, 11, 1),
            end: new Date(2026, 11, 10, 23),
        });

        expect(series.labels).toHaveLength(10);
        expect(series.labels[0]).toBe('01/12');
        expect(series.clients).toEqual([1, 1, 0, 0, 1, 0, 0, 0, 1, 0]);
        expect(series.proposals[1]).toBe(1);
        expect(series.responses[9]).toBe(1);
    });
});

describe('getFollowUps', () => {
    it('lista quem está sem resposta há N dias ou mais', () => {
        expect(getFollowUps(records, rules(3), now)).toHaveLength(1);
        expect(getFollowUps(records, rules(7), now)).toHaveLength(0);
    });

    it('tira quem já recebeu o máximo de retornos', () => {
        const insisted = makeRecord({
            response: 'Aguardando resposta',
            history: [event('cadastro', day(1)), event('whatsapp', day(1)), event('whatsapp', day(4))],
        });
        expect(getFollowUps([insisted], rules(3, 2), now)).toHaveLength(1);
        expect(getFollowUps([insisted], rules(3, 1), now)).toHaveLength(0);
    });

    it('respeita o agendamento manual em vez do prazo padrão', () => {
        const scheduled = makeRecord({
            response: 'Aguardando resposta',
            nextFollowUpAt: new Date(2026, 11, 11).toISOString(),
            history: [event('cadastro', day(9)), event('whatsapp', day(9))],
        });
        const due = { ...scheduled, nextFollowUpAt: new Date(2026, 11, 9).toISOString() };

        expect(getFollowUps([scheduled], rules(1), now)).toHaveLength(0);
        expect(getFollowUps([due], rules(30), now)).toHaveLength(1);
    });
});

describe('countFollowUps', () => {
    it('conta as propostas depois da primeira, recomeçando quando o cliente responde', () => {
        const history = [
            event('whatsapp', day(1)),
            event('whatsapp', day(3)),
            event('resposta', day(4)),
            event('email', day(6)),
        ];
        expect(countFollowUps(makeRecord({ history: history.slice(0, 1) }))).toBe(0);
        expect(countFollowUps(makeRecord({ history: history.slice(0, 2) }))).toBe(1);
        expect(countFollowUps(makeRecord({ history }))).toBe(1);
    });
});

describe('getRecentActivity', () => {
    it('ordena todos os eventos do mais recente para o mais antigo', () => {
        const activity = getRecentActivity(records, 3);
        expect(activity.map(({ type }) => type)).toEqual(['resposta', 'cadastro', 'sem-contato']);
    });
});

describe('toCumulative', () => {
    it('soma os valores ao longo do período', () => {
        expect(toCumulative([1, 0, 2, 0])).toEqual([1, 1, 3, 3]);
    });

    describe('buildOperationalInsights', () => {
        it('resume taxa por categoria de mensagem, especialistas e padrões de resposta', () => {
            const record = makeRecord({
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
            const insights = buildOperationalInsights([record], {
                start: new Date(2026, 11, 1),
                end: new Date(2026, 11, 10, 23),
            });

            expect(insights.channels).toEqual([{ channel: 'WhatsApp', sent: 1, responded: 1, rate: 100 }]);
            expect(insights.messageTypes[0].name).toBe('Retorno');
            expect(insights.specialists).toEqual([{ name: 'Carlos', forwarded: 1 }]);
            expect(insights.responsibles).toEqual([{ name: 'Mariana', clients: 1 }]);
            expect(insights.responseWeekdays[0].name).toBe('Quarta');
            expect(insights.bestResponseHour).toBe(14);
        });
    });
});

describe('getFollowUpQueue', () => {
    const waiting = (id: string, proposalDay: number, overrides = {}) =>
        makeRecord({
            id,
            response: 'Aguardando resposta',
            history: [event('cadastro', day(1)), event('whatsapp', day(proposalDay))],
            ...overrides,
        });

    it('ordena por quem espera há mais tempo e tira pulados e bloqueados', () => {
        const queue = getFollowUpQueue(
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

describe('hasReceivedProposal', () => {
    it('é verdadeiro só para quem já recebeu WhatsApp ou e-mail', () => {
        expect(hasReceivedProposal(records[1])).toBe(true);
        expect(hasReceivedProposal(records[2])).toBe(false);
        expect(hasReceivedProposal(undefined)).toBe(false);
    });
});

describe('getNotResponded', () => {
    const range = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 31, 23, 59, 59) };
    const proposal = (date: string) => ({
        id: date,
        date,
        type: 'whatsapp' as const,
        description: 'Proposta',
    });

    it('lista quem aguarda resposta e recebeu proposta no período, do mais antigo ao mais recente', () => {
        const recent = makeRecord({ name: 'Recente', history: [proposal('2026-12-20T10:00:00.000Z')] });
        const older = makeRecord({ name: 'Antigo', history: [proposal('2026-12-05T10:00:00.000Z')] });
        const answered = makeRecord({
            name: 'Respondeu',
            response: 'Interessado',
            history: [proposal('2026-12-06T10:00:00.000Z')],
        });
        const outOfRange = makeRecord({ name: 'Fora', history: [proposal('2026-10-01T10:00:00.000Z')] });

        const result = getNotResponded([recent, older, answered, outOfRange], range);

        expect(result.map(({ record }) => record.name)).toEqual(['Antigo', 'Recente']);
        expect(result[0].lastProposalAt).toBe('2026-12-05T10:00:00.000Z');
    });
});

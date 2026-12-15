import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente } from '../types/cliente';
import { camposDoAgendamento } from './agenda';
import { getPrioridades, getProximosCompromissos } from './prioridades';

const now = new Date(2026, 11, 14, 15);
const rules = { followUpDays: 3, maxFollowUps: 2 };
const event = (type: EventoCliente['type'], day: number, hour = 10): EventoCliente => ({
    id: `${type}-${day}-${hour}`,
    type,
    date: new Date(2026, 11, day, hour).toISOString(),
    description: type,
});

describe('getPrioridades', () => {
    it('ordena atrasados, hoje pelo horário, interessados e sem resposta', () => {
        const clientes = [
            makeCliente({ name: 'Sem resposta', history: [event('whatsapp', 1)] }),
            makeCliente({
                name: 'Interessado',
                response: 'Interessado',
                history: [event('whatsapp', 5), event('resposta', 12)],
            }),
            makeCliente({ name: 'Hoje 16h', ...camposDoAgendamento({ date: '2026-12-14', time: '16:00' }) }),
            makeCliente({ name: 'Hoje 9h', ...camposDoAgendamento({ date: '2026-12-14', time: '09:00' }) }),
            makeCliente({ name: 'Atrasado 1', ...camposDoAgendamento({ date: '2026-12-13' }) }),
            makeCliente({ name: 'Atrasado 4', ...camposDoAgendamento({ date: '2026-12-10' }) }),
            makeCliente({ name: 'Novo', status: 'Pendente', history: [] }),
        ];

        const { itens, pendentes } = getPrioridades(clientes, rules, now);

        expect(itens.map(({ cliente }) => cliente.name)).toEqual([
            'Atrasado 4',
            'Atrasado 1',
            'Hoje 9h',
            'Hoje 16h',
            'Interessado',
            'Sem resposta',
        ]);
        expect(itens[0].detalhe).toBe('Atrasado há 4 dias');
        expect(itens[1].detalhe).toBe('Era para ontem');
        expect(itens[2].detalhe).toBe('Hoje, 09:00');
        expect(itens[4].detalhe).toBe('Respondeu há 2 dias');
        expect(pendentes).toBe(1);
    });

    it('deixa de fora quem pediu para não ser contatado', () => {
        const clientes = [
            makeCliente({ response: 'Interessado', status: 'Não deseja contato' }),
            makeCliente({ status: 'Lead não qualificado', ...camposDoAgendamento({ date: '2026-12-10' }) }),
        ];
        expect(getPrioridades(clientes, rules, now).itens).toEqual([]);
    });
});

describe('getProximosCompromissos', () => {
    it('mostra de hoje em diante, sem o que já passou de hoje', () => {
        const clientes = [
            makeCliente({ name: 'Passou', ...camposDoAgendamento({ date: '2026-12-14', time: '09:00' }) }),
            makeCliente({
                name: 'Mais tarde',
                ...camposDoAgendamento({ date: '2026-12-14', time: '17:00' }),
            }),
            makeCliente({ name: 'Amanhã', ...camposDoAgendamento({ date: '2026-12-15' }) }),
            makeCliente({ name: 'Quinta', ...camposDoAgendamento({ date: '2026-12-17', time: '10:30' }) }),
            makeCliente({ name: 'Ontem', ...camposDoAgendamento({ date: '2026-12-13' }) }),
        ];

        const { itens, total } = getProximosCompromissos(clientes, rules, 2, now);

        expect(total).toBe(3);
        expect(itens.map(({ cliente, quando, horario }) => [cliente.name, quando, horario])).toEqual([
            ['Mais tarde', 'Hoje', '17:00'],
            ['Amanhã', 'Amanhã', undefined],
        ]);
        expect(getProximosCompromissos(clientes, rules, 5, now).itens[2].quando).toBe('Qui, 17/12');
    });
});

import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { camposDoAgendamento } from './agenda';
import { getLembretes } from './lembretes';

const NOW = new Date('2026-12-14T14:00:00');

describe('lembretes antes do retorno', () => {
    const clientes = [
        makeCliente({ id: 'a', name: 'Ana', ...camposDoAgendamento({ date: '2026-12-14', time: '14:10' }) }),
        makeCliente({ id: 'b', name: 'Bia', ...camposDoAgendamento({ date: '2026-12-14', time: '15:00' }) }),
        makeCliente({ id: 'c', name: 'Caio', ...camposDoAgendamento({ date: '2026-12-14', time: '13:30' }) }),
        makeCliente({ id: 'd', name: 'Davi', ...camposDoAgendamento({ date: '2026-12-15', time: '14:05' }) }),
        makeCliente({ id: 'e', name: 'Eva', ...camposDoAgendamento({ date: '2026-12-14' }) }),
    ];

    it('avisa só os retornos de hoje que começam dentro da antecedência', () => {
        expect(getLembretes(clientes, 15, NOW).map(({ cliente, faltam }) => [cliente.id, faltam])).toEqual([
            ['a', 10],
        ]);
        expect(getLembretes(clientes, 60, NOW).map(({ cliente }) => cliente.id)).toEqual(['a', 'b']);
    });

    it('0 minutos desliga o lembrete', () => {
        expect(getLembretes(clientes, 0, NOW)).toEqual([]);
    });
});

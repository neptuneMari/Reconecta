import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { camposDoAgendamento } from './agenda';
import { AVANCADOS_VAZIO, combinaAvancados, contarAvancados } from './filtrosAvancados';

const now = new Date(2026, 11, 14, 15);
const respondeu = {
    id: 'r',
    type: 'resposta' as const,
    date: new Date(2026, 11, 10).toISOString(),
    description: 'Resposta registrada: Interessado',
};

describe('filtros avançados', () => {
    const vip = makeCliente({ tags: ['VIP'], history: [respondeu] });
    const atrasado = makeCliente({ ...camposDoAgendamento({ date: '2026-12-10' }) });
    const futuro = makeCliente({ ...camposDoAgendamento({ date: '2026-12-20' }) });
    const todos = [vip, atrasado, futuro];
    const filtrar = (filtros: Partial<typeof AVANCADOS_VAZIO>) =>
        todos.filter((cliente) => combinaAvancados(cliente, { ...AVANCADOS_VAZIO, ...filtros }, now));

    it('filtra por tag, sem diferenciar maiúsculas', () => {
        expect(filtrar({ tag: 'vip' })).toEqual([vip]);
    });

    it('filtra por retorno', () => {
        expect(filtrar({ retorno: 'marcado' })).toEqual([atrasado, futuro]);
        expect(filtrar({ retorno: 'atrasado' })).toEqual([atrasado]);
        expect(filtrar({ retorno: 'sem' })).toEqual([vip]);
    });

    it('filtra por quem já respondeu', () => {
        expect(filtrar({ respondeu: 'respondeu' })).toEqual([vip]);
        expect(filtrar({ respondeu: 'nunca' })).toEqual([atrasado, futuro]);
        expect(contarAvancados({ tag: 'VIP', retorno: 'sem', respondeu: 'todos' })).toBe(2);
    });
});

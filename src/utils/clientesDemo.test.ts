import { describe, expect, it } from 'vitest';
import { RESPOSTAS_CLIENTE, STATUS_CONTATO } from '../types/cliente';
import { buildClientesDemo } from './clientesDemo';
import { buildFunil } from './indicadores';

const NOW = new Date('2026-12-03T15:00:00');

describe('clientes da demonstração', () => {
    const clientes = buildClientesDemo({ now: NOW });

    it('gera sempre a mesma lista para a mesma semente', () => {
        expect(buildClientesDemo({ now: NOW })).toEqual(clientes);
        expect(clientes).toHaveLength(48);
    });

    it('usa só valores válidos, telefones únicos e e-mails de domínio reservado para exemplos', () => {
        expect(new Set(clientes.map(({ phone }) => phone)).size).toBe(clientes.length);
        clientes.forEach((cliente) => {
            expect(STATUS_CONTATO).toContain(cliente.status);
            if (cliente.response) expect(RESPOSTAS_CLIENTE).toContain(cliente.response);
            if (cliente.email) expect(cliente.email).toMatch(/@example\.com$/);
        });
    });

    it('nenhum acontecimento fica no futuro', () => {
        clientes.forEach(({ history, createdAt }) => {
            expect(new Date(createdAt).getTime()).toBeLessThanOrEqual(NOW.getTime());
            history.forEach(({ date }) =>
                expect(new Date(date).getTime()).toBeLessThanOrEqual(NOW.getTime()),
            );
        });
    });

    it('tem clientes em todas as etapas do funil', () => {
        expect(buildFunil(clientes).every(({ count }) => count > 0)).toBe(true);
    });
});

import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import {
    countByStatusFilter,
    filterAndSortClientes,
    isResponseFilter,
    matchesFilter,
} from './filtrosClientes';

const ana = makeCliente({
    name: 'Ana',
    status: 'WhatsApp enviado',
    response: 'Interessado',
    channel: 'WhatsApp',
    updatedAt: '2026-12-01T10:00:00.000Z',
});
const bruno = makeCliente({
    name: 'Bruno',
    status: 'Pendente',
    response: undefined,
    channel: 'Nenhum',
    updatedAt: '2026-12-02T10:00:00.000Z',
});
const carla = makeCliente({
    name: 'Carla',
    status: 'E-mail enviado',
    response: 'Aguardando resposta',
    channel: 'E-mail',
    updatedAt: '2026-11-30T10:00:00.000Z',
});
const clientes = [ana, bruno, carla];

const allOptions = {
    statusFilter: 'Todos',
    responseFilter: 'Todas',
    channel: 'Todos',
    sort: 'recent',
} as const;

describe('clientFilters', () => {
    it('reconhece quando o filtro é de resposta e quando é de status', () => {
        expect(isResponseFilter('Interessado')).toBe(true);
        expect(isResponseFilter('Pendente')).toBe(false);
        expect(matchesFilter(ana, 'Interessado')).toBe(true);
        expect(matchesFilter(bruno, 'Pendente')).toBe(true);
        expect(matchesFilter(carla, 'Todos')).toBe(true);
    });

    it('conta os clientes de cada status', () => {
        expect(countByStatusFilter(clientes)).toMatchObject({
            Todos: 3,
            Pendente: 1,
            'WhatsApp enviado': 1,
            'E-mail enviado': 1,
        });
    });

    it('ordena pela atualização mais recente ou pelo nome', () => {
        expect(filterAndSortClientes(clientes, allOptions).map(({ name }) => name)).toEqual([
            'Bruno',
            'Ana',
            'Carla',
        ]);
        expect(
            filterAndSortClientes(clientes, { ...allOptions, sort: 'name' }).map(({ name }) => name),
        ).toEqual(['Ana', 'Bruno', 'Carla']);
    });

    it('combina status, resposta e canal', () => {
        expect(filterAndSortClientes(clientes, { ...allOptions, channel: 'E-mail' })).toEqual([carla]);
        expect(filterAndSortClientes(clientes, { ...allOptions, responseFilter: 'Interessado' })).toEqual([
            ana,
        ]);
        expect(
            filterAndSortClientes(clientes, { ...allOptions, statusFilter: 'Pendente', channel: 'WhatsApp' }),
        ).toEqual([]);
    });

    it('não muda a ordem da lista original', () => {
        filterAndSortClientes(clientes, { ...allOptions, sort: 'name' });
        expect(clientes.map(({ name }) => name)).toEqual(['Ana', 'Bruno', 'Carla']);
    });
});

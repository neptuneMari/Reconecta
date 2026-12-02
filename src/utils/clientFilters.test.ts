import { describe, expect, it } from 'vitest';
import { makeRecord } from '../test/factories';
import { countByStatusFilter, filterAndSortClients, isResponseFilter, matchesFilter } from './clientFilters';

const ana = makeRecord({
    name: 'Ana',
    status: 'WhatsApp enviado',
    response: 'Interessado',
    channel: 'WhatsApp',
    updatedAt: '2026-12-01T10:00:00.000Z',
});
const bruno = makeRecord({
    name: 'Bruno',
    status: 'Pendente',
    response: undefined,
    channel: 'Nenhum',
    updatedAt: '2026-12-02T10:00:00.000Z',
});
const carla = makeRecord({
    name: 'Carla',
    status: 'E-mail enviado',
    response: 'Aguardando resposta',
    channel: 'E-mail',
    updatedAt: '2026-11-30T10:00:00.000Z',
});
const records = [ana, bruno, carla];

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
        expect(countByStatusFilter(records)).toMatchObject({
            Todos: 3,
            Pendente: 1,
            'WhatsApp enviado': 1,
            'E-mail enviado': 1,
        });
    });

    it('ordena pela atualização mais recente ou pelo nome', () => {
        expect(filterAndSortClients(records, allOptions).map(({ name }) => name)).toEqual([
            'Bruno',
            'Ana',
            'Carla',
        ]);
        expect(
            filterAndSortClients(records, { ...allOptions, sort: 'name' }).map(({ name }) => name),
        ).toEqual(['Ana', 'Bruno', 'Carla']);
    });

    it('combina status, resposta e canal', () => {
        expect(filterAndSortClients(records, { ...allOptions, channel: 'E-mail' })).toEqual([carla]);
        expect(filterAndSortClients(records, { ...allOptions, responseFilter: 'Interessado' })).toEqual([
            ana,
        ]);
        expect(
            filterAndSortClients(records, { ...allOptions, statusFilter: 'Pendente', channel: 'WhatsApp' }),
        ).toEqual([]);
    });

    it('não muda a ordem da lista original', () => {
        filterAndSortClients(records, { ...allOptions, sort: 'name' });
        expect(records.map(({ name }) => name)).toEqual(['Ana', 'Bruno', 'Carla']);
    });
});

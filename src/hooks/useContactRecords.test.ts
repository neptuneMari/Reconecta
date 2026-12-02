// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { database } from '../services/database';
import { useStorageFailure } from '../services/storageHealth';
import { makeRecord } from '../test/factories';
import { useContactRecords } from './useContactRecords';

const setup = async () => {
    const hook = renderHook(() => useContactRecords());
    await waitFor(() => expect(hook.result.current.isLoaded).toBe(true));
    return hook;
};

describe('useContactRecords', () => {
    afterEach(async () => {
        vi.restoreAllMocks();
        await database.contacts.clear();
    });

    it('não derruba a tela se o banco não conseguir ler os clientes', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.spyOn(database.contacts, 'orderBy').mockImplementation(() => {
            throw new Error('banco corrompido');
        });

        const { result } = renderHook(() => ({
            clients: useContactRecords(),
            hasStorageFailure: useStorageFailure(),
        }));

        await waitFor(() => expect(result.current.hasStorageFailure).toBe(true));
        expect(result.current.clients.isLoaded).toBe(false);
        expect(result.current.clients.records).toEqual([]);
    });

    it('lê os clientes que já estão no banco', async () => {
        await database.contacts.add(makeRecord({ name: 'Ana', phone: '5511911111111' }));

        const { result } = await setup();

        await waitFor(() => expect(result.current.records.map(({ name }) => name)).toEqual(['Ana']));
    });

    it('importa clientes sem duplicar telefones', async () => {
        await database.contacts.add(makeRecord({ name: 'Ana', phone: '5511911111111' }));
        const { result } = await setup();

        await act(() =>
            result.current.importClients(
                [
                    { name: 'Ana de novo', phone: '5511911111111' },
                    { name: 'Bruno', phone: '5511922222222' },
                    { name: 'Bruno repetido', phone: '5511922222222' },
                ],
                'clientes.xlsx',
            ),
        );

        await waitFor(() => expect(result.current.records).toHaveLength(2));
        expect(result.current.findByPhone('5511922222222')?.status).toBe('Pendente');
        expect(result.current.findByPhone('5511911111111')?.name).toBe('Ana');
    });

    it('registra resposta e bloqueio só no cliente certo', async () => {
        const ana = makeRecord({ name: 'Ana', phone: '5511911111111' });
        const bruno = makeRecord({ name: 'Bruno', phone: '5511922222222' });
        await database.contacts.bulkAdd([ana, bruno]);
        const { result } = await setup();

        await act(() => result.current.setResponse(ana.id, 'Interessado'));
        await act(() => result.current.optOut(bruno.id));

        await waitFor(() => expect(result.current.isOptedOut(bruno.phone)).toBe(true));
        const saved = result.current.findByPhone(ana.phone);
        expect(saved?.response).toBe('Interessado');
        expect(saved?.history.at(-1)?.type).toBe('resposta');
        expect(result.current.isOptedOut(ana.phone)).toBe(false);
    });

    it('exclui um cliente e desfaz a exclusão', async () => {
        const ana = makeRecord({ name: 'Ana', phone: '5511911111111' });
        await database.contacts.add(ana);
        const { result } = await setup();

        await act(() => result.current.deleteClient(ana.id));
        await waitFor(() => expect(result.current.records).toHaveLength(0));

        await act(() => result.current.restoreClient(ana));
        await waitFor(() => expect(result.current.records.map(({ id }) => id)).toEqual([ana.id]));
    });
});

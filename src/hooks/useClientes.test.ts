// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { database } from '../services/database';
import { useStorageFailure, useStorageReadFailure } from '../services/storageHealth';
import { makeCliente } from '../test/factories';
import { useClientes } from './useClientes';

const setup = async () => {
    const hook = renderHook(() => useClientes());
    await waitFor(() => expect(hook.result.current.isLoaded).toBe(true));
    return hook;
};

describe('useClientes', () => {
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
            cadastro: useClientes(),
            hasStorageFailure: useStorageFailure(),
            hasReadFailure: useStorageReadFailure(),
        }));

        await waitFor(() => expect(result.current.hasStorageFailure).toBe(true));
        expect(result.current.hasReadFailure).toBe(true);
        expect(result.current.cadastro.isLoaded).toBe(false);
        expect(result.current.cadastro.clientes).toEqual([]);
    });

    it('lê os clientes que já estão no banco', async () => {
        await database.contacts.add(makeCliente({ name: 'Ana', phone: '5511911111111' }));

        const { result } = await setup();

        await waitFor(() => expect(result.current.clientes.map(({ name }) => name)).toEqual(['Ana']));
    });

    it('importa clientes sem duplicar telefones', async () => {
        await database.contacts.add(makeCliente({ name: 'Ana', phone: '5511911111111' }));
        const { result } = await setup();

        await act(() =>
            result.current.importClientes(
                [
                    { name: 'Ana de novo', phone: '5511911111111' },
                    { name: 'Bruno', phone: '5511922222222' },
                    { name: 'Bruno repetido', phone: '5511922222222' },
                ],
                'clientes.xlsx',
            ),
        );

        await waitFor(() => expect(result.current.clientes).toHaveLength(2));
        expect(result.current.findByPhone('5511922222222')?.status).toBe('Pendente');
        expect(result.current.findByPhone('5511911111111')?.name).toBe('Ana');
    });

    it('registra resposta e bloqueio só no cliente certo', async () => {
        const ana = makeCliente({ name: 'Ana', phone: '5511911111111' });
        const bruno = makeCliente({ name: 'Bruno', phone: '5511922222222' });
        await database.contacts.bulkAdd([ana, bruno]);
        const { result } = await setup();

        await act(() => result.current.setResponse(ana.id, 'Interessado'));
        await act(() => result.current.optOut(bruno.id));

        await waitFor(() => expect(result.current.isOptedOut('5511922222222')).toBe(true));
        const saved = result.current.findByPhone('5511911111111');
        expect(saved?.response).toBe('Interessado');
        expect(saved?.history.at(-1)?.type).toBe('resposta');
        expect(result.current.isOptedOut('5511911111111')).toBe(false);
    });

    it('desbloqueia quem estava bloqueado', async () => {
        const bruno = makeCliente({ name: 'Bruno', phone: '5511922222222' });
        await database.contacts.add(bruno);
        const { result } = await setup();

        await act(() => result.current.optOut(bruno.id));
        await waitFor(() => expect(result.current.isOptedOut('5511922222222')).toBe(true));
        await act(() => result.current.optIn(bruno.id));

        await waitFor(() => expect(result.current.isOptedOut('5511922222222')).toBe(false));
        const salvo = result.current.findByPhone('5511922222222');
        expect(salvo?.status).toBe('Pendente');
        expect(salvo?.failureReason).toBeUndefined();
        expect(salvo?.history.at(-1)?.description).toContain('desbloqueado');
    });

    it('ligação atendida conclui o retorno', async () => {
        const agendado = { nextFollowUpAt: new Date(2026, 11, 14).toISOString(), followUpTime: '10:00' };
        const ana = makeCliente({ name: 'Ana', phone: '5511911111111', ...agendado });
        const bruno = makeCliente({ name: 'Bruno', phone: '5511922222222', ...agendado });
        await database.contacts.bulkAdd([ana, bruno]);
        const { result } = await setup();

        await act(() => result.current.registerCall(ana.id, 'Atendeu'));
        await act(() => result.current.registerCall(bruno.id, 'Não atendeu'));

        await waitFor(() =>
            expect(result.current.findByPhone('5511911111111')?.nextFollowUpAt).toBeUndefined(),
        );
        expect(result.current.findByPhone('5511911111111')?.followUpTime).toBeUndefined();
        expect(result.current.findByPhone('5511922222222')?.nextFollowUpAt).toBe(agendado.nextFollowUpAt);
    });

    it('exclui um cliente e desfaz a exclusão', async () => {
        const ana = makeCliente({ name: 'Ana', phone: '5511911111111' });
        await database.contacts.add(ana);
        const { result } = await setup();

        await act(() => result.current.deleteCliente(ana.id));
        await waitFor(() => expect(result.current.clientes).toHaveLength(0));

        await act(() => result.current.restoreCliente(ana));
        await waitFor(() => expect(result.current.clientes.map(({ id }) => id)).toEqual([ana.id]));
    });
});

describe('useClientes: cliente só com e-mail', () => {
    afterEach(async () => {
        await database.contacts.clear();
    });

    it('registra dois envios para o mesmo e-mail como um cliente só', async () => {
        const { result } = await setup();
        const sendTo = (email: string) =>
            result.current.registerAttempt({
                name: 'Carla Dias',
                email,
                hasWhatsApp: false,
                channel: 'E-mail',
                status: 'E-mail enviado',
                message: '',
            });

        await act(() => sendTo('carla@email.com'));
        await act(() => sendTo('Carla@Email.com'));

        await waitFor(() => expect(result.current.findByEmail('carla@email.com')?.history).toHaveLength(3));
        expect(result.current.clientes).toHaveLength(1);
        expect(result.current.clientes[0].phone).toBeUndefined();
    });

    it('vários clientes sem telefone convivem no banco', async () => {
        const { result } = await setup();
        const sendTo = (email: string) =>
            result.current.registerAttempt({
                name: 'Cliente',
                email,
                hasWhatsApp: false,
                channel: 'E-mail',
                status: 'E-mail enviado',
                message: '',
            });

        await act(() => sendTo('a@email.com'));
        await act(() => sendTo('b@email.com'));

        await waitFor(() => expect(result.current.clientes).toHaveLength(2));
    });

    it('reconhece quem pediu para não receber, pelo e-mail', async () => {
        await database.contacts.add(
            makeCliente({ phone: undefined, email: 'carla@email.com', status: 'Não deseja contato' }),
        );
        const { result } = await setup();

        await waitFor(() => expect(result.current.isEmailOptedOut('CARLA@email.com')).toBe(true));
        expect(result.current.isEmailOptedOut('outra@email.com')).toBe(false);
    });
});

describe('useClientes: importar clientes só com e-mail', () => {
    afterEach(async () => {
        await database.contacts.clear();
    });

    it('cria os novos como pendentes e ignora quem já tem aquele e-mail', async () => {
        await database.contacts.add(makeCliente({ phone: '5511911111111', email: 'ana@email.com' }));
        const { result } = await setup();

        await act(() =>
            result.current.importClientes(
                [
                    { name: 'Ana de novo', email: 'ANA@email.com' },
                    { name: 'Carla', email: 'carla@email.com' },
                    { name: 'Bruno', phone: '5511922222222' },
                ],
                'clientes.xlsx',
            ),
        );

        await waitFor(() => expect(result.current.clientes).toHaveLength(3));
        const carla = result.current.findByEmail('carla@email.com');
        expect(carla?.status).toBe('Pendente');
        expect(carla?.phone).toBeUndefined();
        expect(result.current.findByEmail('ana@email.com')?.phone).toBe('5511911111111');
    });
});

describe('useClientes: desfazer um registro', () => {
    afterEach(async () => {
        await database.contacts.clear();
    });

    const attempt = {
        name: 'Ana Lima',
        phone: '5511911111111',
        hasWhatsApp: true,
        channel: 'WhatsApp' as const,
        status: 'WhatsApp enviado' as const,
        message: 'Olá',
    };

    it('cliente novo: desfazer apaga o cadastro criado', async () => {
        const { result } = await setup();

        await act(() => result.current.registerAttempt(attempt));
        await waitFor(() => expect(result.current.clientes).toHaveLength(1));

        await act(() => result.current.undoAttempt(attempt, undefined));
        await waitFor(() => expect(result.current.clientes).toHaveLength(0));
    });

    it('cliente que já existia: desfazer devolve a versão anterior', async () => {
        const before = makeCliente({ name: 'Ana Lima', phone: '5511911111111', status: 'Pendente' });
        await database.contacts.add(before);
        const { result } = await setup();

        await act(() => result.current.registerAttempt(attempt));
        await waitFor(() =>
            expect(result.current.findByPhone(before.phone ?? '')?.status).toBe('WhatsApp enviado'),
        );

        await act(() => result.current.undoAttempt(attempt, before));
        await waitFor(() => expect(result.current.findByPhone(before.phone ?? '')).toEqual(before));
    });
});

describe('useClientes: avisa quem chamou se o salvamento falhou', () => {
    afterEach(async () => {
        vi.restoreAllMocks();
        await database.contacts.clear();
    });

    const attempt = {
        name: 'Ana Lima',
        phone: '5511911111111',
        hasWhatsApp: true,
        channel: 'WhatsApp' as const,
        status: 'WhatsApp enviado' as const,
        message: 'Olá',
    };

    it('devolve true quando salvou', async () => {
        const { result } = await setup();
        let isSaved = false;
        await act(async () => {
            isSaved = await result.current.registerAttempt(attempt);
        });
        expect(isSaved).toBe(true);
    });

    it('devolve false quando o banco recusou', async () => {
        const { result } = await setup();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.spyOn(database, 'transaction').mockRejectedValue(new Error('disco cheio'));

        let isSaved = true;
        await act(async () => {
            isSaved = await result.current.registerAttempt(attempt);
        });
        expect(isSaved).toBe(false);
    });
});

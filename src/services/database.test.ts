import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { database } from './database';
import { loadHandle, saveHandle } from './handleStorage';
import { makeCliente } from '../test/factories';

describe('database', () => {
    afterEach(async () => {
        await database.contacts.clear();
    });

    it('salva e lê um cliente', async () => {
        const cliente = makeCliente({ name: 'Ana Souza', phone: '5511911111111' });

        await database.contacts.add(cliente);
        const saved = await database.contacts.get(cliente.id);

        expect(saved?.name).toBe('Ana Souza');
    });

    it('busca clientes pelo status usando o índice', async () => {
        await database.contacts.bulkAdd([
            makeCliente({ phone: '5511911111111', status: 'Pendente' }),
            makeCliente({ phone: '5511922222222', status: 'Pendente' }),
            makeCliente({ phone: '5511933333333', status: 'WhatsApp enviado' }),
        ]);

        const pending = await database.contacts.where('status').equals('Pendente').count();

        expect(pending).toBe(2);
    });

    it('não deixa cadastrar dois clientes com o mesmo telefone', async () => {
        await database.contacts.add(makeCliente({ phone: '5511911111111' }));

        await expect(database.contacts.add(makeCliente({ phone: '5511911111111' }))).rejects.toThrow();
    });

    it('atualiza só um cliente, sem mexer nos outros', async () => {
        const ana = makeCliente({ name: 'Ana', phone: '5511911111111' });
        const bruno = makeCliente({ name: 'Bruno', phone: '5511922222222' });
        await database.contacts.bulkAdd([ana, bruno]);

        await database.contacts.update(ana.id, { response: 'Interessado' });

        expect((await database.contacts.get(ana.id))?.response).toBe('Interessado');
        expect((await database.contacts.get(bruno.id))?.response).toBe('Aguardando resposta');
    });
});

describe('database e planilha lembrada', () => {
    it('não apaga a planilha que o handleStorage guarda no IndexedDB', async () => {
        const handle = { name: 'controle.xlsx' } as unknown as FileSystemFileHandle;

        await saveHandle(handle);
        await database.open();

        expect(await loadHandle()).toEqual(handle);
    });
});

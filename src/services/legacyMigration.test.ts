import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { database } from './database';
import { migrateFromLocalStorage } from './legacyMigration';
import { makeCliente } from '../test/factories';

const RECORDS_KEY = 'reconecta:registros';
const DELETED_KEY = 'reconecta:registros:excluidos';

const createFakeStorage = () => {
    const items = new Map<string, string>();
    return {
        getItem: (key: string) => items.get(key) ?? null,
        setItem: (key: string, value: string) => void items.set(key, value),
        removeItem: (key: string) => void items.delete(key),
    };
};

describe('migrateFromLocalStorage', () => {
    beforeEach(() => {
        vi.stubGlobal('localStorage', createFakeStorage());
    });

    afterEach(async () => {
        vi.unstubAllGlobals();
        await database.contacts.clear();
    });

    it('não faz nada quando não há clientes antigos', async () => {
        expect(await migrateFromLocalStorage()).toBe(0);
        expect(await database.contacts.count()).toBe(0);
    });

    it('leva os clientes para o banco e apaga as chaves antigas', async () => {
        const ana = makeCliente({ name: 'Ana', phone: '5511911111111' });
        const bruno = makeCliente({ name: 'Bruno', phone: '5511922222222' });
        localStorage.setItem(RECORDS_KEY, JSON.stringify([ana, bruno]));
        localStorage.setItem(DELETED_KEY, '{}');

        expect(await migrateFromLocalStorage()).toBe(2);

        expect((await database.contacts.get(ana.id))?.name).toBe('Ana');
        expect((await database.contacts.get(bruno.id))?.name).toBe('Bruno');
        expect(localStorage.getItem(RECORDS_KEY)).toBeNull();
        expect(localStorage.getItem(DELETED_KEY)).toBeNull();
    });

    it('não duplica quem já está no banco', async () => {
        await database.contacts.add(makeCliente({ name: 'Ana no banco', phone: '5511911111111' }));
        localStorage.setItem(
            RECORDS_KEY,
            JSON.stringify([
                makeCliente({ name: 'Ana antiga', phone: '5511911111111' }),
                makeCliente({ name: 'Bruno', phone: '5511922222222' }),
            ]),
        );

        expect(await migrateFromLocalStorage()).toBe(1);

        expect(await database.contacts.count()).toBe(2);
        expect((await database.contacts.get({ phone: '5511911111111' }))?.name).toBe('Ana no banco');
    });

    it('não apaga nada se o JSON estiver corrompido', async () => {
        localStorage.setItem(RECORDS_KEY, '[{"name": "Ana"');

        await expect(migrateFromLocalStorage()).rejects.toThrow();

        expect(localStorage.getItem(RECORDS_KEY)).toBe('[{"name": "Ana"');
        expect(await database.contacts.count()).toBe(0);
    });
});

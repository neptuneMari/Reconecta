import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCliente } from '../test/factories';
import { database } from './database';
import { renameStoredData, renameStoredKeys } from './storageRename';

const createFakeStorage = () => {
    const items = new Map<string, string>();
    return {
        get length() {
            return items.size;
        },
        key: (index: number) => [...items.keys()][index] ?? null,
        getItem: (key: string) => items.get(key) ?? null,
        setItem: (key: string, value: string) => void items.set(key, value),
        removeItem: (key: string) => void items.delete(key),
        clear: () => items.clear(),
    } as Storage;
};

describe('troca do nome antigo dos dados salvos', () => {
    beforeEach(() => vi.stubGlobal('localStorage', createFakeStorage()));

    afterEach(async () => {
        vi.unstubAllGlobals();
        await database.contacts.clear();
    });

    it('leva as configurações para a chave nova e apaga a antiga', () => {
        localStorage.setItem('venngo-contatos:configuracoes', '{"a":1}');
        localStorage.setItem('venngo-contatos:importacoes', '[]');
        localStorage.setItem('outro-site', 'x');

        expect(renameStoredKeys()).toBe(2);
        expect(localStorage.getItem('reconecta:configuracoes')).toBe('{"a":1}');
        expect(localStorage.getItem('reconecta:importacoes')).toBe('[]');
        expect(localStorage.getItem('venngo-contatos:configuracoes')).toBeNull();
        expect(localStorage.getItem('outro-site')).toBe('x');
    });

    it('não sobrescreve o que já foi salvo com o nome novo', () => {
        localStorage.setItem('reconecta:configuracoes', 'novo');
        localStorage.setItem('venngo-contatos:configuracoes', 'antigo');

        renameStoredKeys();
        expect(localStorage.getItem('reconecta:configuracoes')).toBe('novo');
    });

    it('copia os clientes do banco antigo para o novo e apaga o antigo', async () => {
        const old = new Dexie('venngo-contatos-clientes');
        old.version(2).stores({ contacts: 'id, &phone, email, status, response, createdAt, nextFollowUpAt' });
        const ana = makeCliente({ name: 'Ana', phone: '5511911111111' });
        await old.table('contacts').add(ana);
        old.close();

        await renameStoredData();

        expect(await database.contacts.get(ana.id)).toMatchObject({ name: 'Ana' });
        expect(await Dexie.exists('venngo-contatos-clientes')).toBe(false);
    });

    it('sem dados antigos, não faz nada', async () => {
        await renameStoredData();
        expect(await database.contacts.count()).toBe(0);
    });
});

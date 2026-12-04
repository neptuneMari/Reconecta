import Dexie from 'dexie';
import type { Cliente } from '../types/cliente';
import { database } from './database';
import { copyHandleFrom } from './handleStorage';
import { STORAGE_PREFIX } from './storageNames';

const OLD_PREFIX = 'venngo-contatos';
const OLD_CONTACTS_DB = `${OLD_PREFIX}-clientes`;
const OLD_FILES_DB = OLD_PREFIX;

export const renameStoredKeys = (storage: Storage = localStorage): number => {
    const oldKeys = Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter(
        (key): key is string => key?.startsWith(`${OLD_PREFIX}:`) ?? false,
    );

    for (const oldKey of oldKeys) {
        const newKey = `${STORAGE_PREFIX}${oldKey.slice(OLD_PREFIX.length)}`;
        const value = storage.getItem(oldKey);
        if (value !== null && storage.getItem(newKey) === null) storage.setItem(newKey, value);
        storage.removeItem(oldKey);
    }
    return oldKeys.length;
};

const moveClientes = async (): Promise<number> => {
    if (!(await Dexie.exists(OLD_CONTACTS_DB))) return 0;

    const old = new Dexie(OLD_CONTACTS_DB);
    old.version(2).stores({ contacts: 'id, &phone, email, status, response, createdAt, nextFollowUpAt' });

    const clientes = await old.table<Cliente, string>('contacts').toArray();
    await database.transaction('rw', database.contacts, async () => {
        const known = new Set(await database.contacts.orderBy('phone').keys());
        await database.contacts.bulkPut(clientes.filter(({ phone }) => !phone || !known.has(phone)));
    });

    old.close();
    await Dexie.delete(OLD_CONTACTS_DB);
    return clientes.length;
};

const moveHandlePlanilha = async (): Promise<void> => {
    if (!(await Dexie.exists(OLD_FILES_DB))) return;
    await copyHandleFrom(OLD_FILES_DB);
    await Dexie.delete(OLD_FILES_DB);
};

export const renameStoredData = async (): Promise<void> => {
    renameStoredKeys();
    await moveClientes();
    await moveHandlePlanilha();
};

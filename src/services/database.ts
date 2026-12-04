import Dexie, { type EntityTable } from 'dexie';
import type { Cliente } from '../types/cliente';
import { CONTACTS_DB_NAME } from './storageNames';

type BancoClientes = Dexie & {
    contacts: EntityTable<Cliente, 'id'>;
};

export const database = new Dexie(CONTACTS_DB_NAME) as BancoClientes;

database.version(1).stores({
    contacts: 'id, &phone, status, response, createdAt, nextFollowUpAt',
});

database.version(2).stores({
    contacts: 'id, &phone, email, status, response, createdAt, nextFollowUpAt',
});

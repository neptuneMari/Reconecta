import Dexie, { type EntityTable } from 'dexie';
import type { ContactRecord } from '../types/contact';

type VenngoDatabase = Dexie & {
    contacts: EntityTable<ContactRecord, 'id'>;
};

export const database = new Dexie('venngo-contatos-clientes') as VenngoDatabase;

database.version(1).stores({
    contacts: 'id, &phone, status, response, createdAt, nextFollowUpAt',
});

database.version(2).stores({
    contacts: 'id, &phone, email, status, response, createdAt, nextFollowUpAt',
});

import { database } from './database';
import { normalizeClientes } from '../utils/clientes';
import { storageKey } from './storageNames';

const LEGACY_RECORDS_KEY = storageKey('registros');
const LEGACY_DELETED_KEY = storageKey('registros:excluidos');

const readLegacyClientes = (): unknown => {
    const saved = localStorage.getItem(LEGACY_RECORDS_KEY);
    return saved ? JSON.parse(saved) : null;
};

export const migrateFromLocalStorage = async (): Promise<number> => {
    const legacy = readLegacyClientes();
    if (legacy === null) return 0;

    const clientes = normalizeClientes(legacy);

    const migrated = await database.transaction('rw', database.contacts, async () => {
        const knownPhones = new Set(await database.contacts.orderBy('phone').keys());
        const missing = clientes.filter(({ phone }) => !phone || !knownPhones.has(phone));

        await database.contacts.bulkAdd(missing);
        return missing.length;
    });

    localStorage.removeItem(LEGACY_RECORDS_KEY);
    localStorage.removeItem(LEGACY_DELETED_KEY);

    return migrated;
};

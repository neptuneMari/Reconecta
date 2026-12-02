import { database } from './database';
import { normalizeRecords } from '../utils/records';

const LEGACY_RECORDS_KEY = 'venngo-contatos:registros';
const LEGACY_DELETED_KEY = 'venngo-contatos:registros:excluidos';

const readLegacyRecords = (): unknown => {
    const saved = localStorage.getItem(LEGACY_RECORDS_KEY);
    return saved ? JSON.parse(saved) : null;
};

export const migrateFromLocalStorage = async (): Promise<number> => {
    const legacy = readLegacyRecords();
    if (legacy === null) return 0;

    const records = normalizeRecords(legacy);

    const migrated = await database.transaction('rw', database.contacts, async () => {
        const knownPhones = new Set(await database.contacts.orderBy('phone').keys());
        const missing = records.filter(({ phone }) => !phone || !knownPhones.has(phone));

        await database.contacts.bulkAdd(missing);
        return missing.length;
    });

    localStorage.removeItem(LEGACY_RECORDS_KEY);
    localStorage.removeItem(LEGACY_DELETED_KEY);

    return migrated;
};

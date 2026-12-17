export const IS_DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo');

export const STORAGE_PREFIX = IS_DEMO ? 'reconecta-demo' : 'reconecta';

export const storageKey = (name: string): string => `${STORAGE_PREFIX}:${name}`;

export const CONTACTS_DB_NAME = `${STORAGE_PREFIX}-clientes`;
export const FILES_DB_NAME = `${STORAGE_PREFIX}-arquivos`;

export const TASKS_STORAGE_KEY = storageKey('tarefas-v1');
export const MESSAGE_LIBRARY_STORAGE_KEY = storageKey('biblioteca-venngo-v1');

// Copy first, preserving the old keys as a recovery fallback.
export const migrateFeatureStorage = (storage: Storage = localStorage, demo = IS_DEMO): void => {
    const prefix = demo ? 'reconecta-demo' : 'reconecta';
    const pairs = [[`reconecta-tarefas-v1${demo ? '-demo' : ''}`, `${prefix}:tarefas-v1`]];
    if (!demo) pairs.push(['reconecta-biblioteca-venngo-v1', `${prefix}:biblioteca-venngo-v1`]);
    for (const [oldKey, newKey] of pairs) {
        const value = storage.getItem(oldKey);
        if (value !== null && storage.getItem(newKey) === null) storage.setItem(newKey, value);
    }
};

export const IS_DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo');

export const STORAGE_PREFIX = IS_DEMO ? 'reconecta-demo' : 'reconecta';

export const storageKey = (name: string): string => `${STORAGE_PREFIX}:${name}`;

export const CONTACTS_DB_NAME = `${STORAGE_PREFIX}-clientes`;
export const FILES_DB_NAME = `${STORAGE_PREFIX}-arquivos`;

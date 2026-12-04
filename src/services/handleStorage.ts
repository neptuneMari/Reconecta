import { FILES_DB_NAME } from './storageNames';

const STORE_NAME = 'arquivos';
const HANDLE_KEY = 'planilha';

const openDatabase = (name = FILES_DB_NAME): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
        const request = indexedDB.open(name, 1);

        request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });

const runTransaction = async <T>(
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>,
    name?: string,
): Promise<T> => {
    const db = await openDatabase(name);

    return new Promise<T>((resolve, reject) => {
        const request = action(db.transaction(STORE_NAME, mode).objectStore(STORE_NAME));

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    }).finally(() => db.close());
};

export const saveHandle = (handle: FileSystemFileHandle): Promise<IDBValidKey> =>
    runTransaction('readwrite', (store) => store.put(handle, HANDLE_KEY));

export const loadHandle = async (): Promise<FileSystemFileHandle | undefined> => {
    try {
        return await runTransaction<FileSystemFileHandle | undefined>('readonly', (store) =>
            store.get(HANDLE_KEY),
        );
    } catch {
        return undefined;
    }
};

export const copyHandleFrom = async (oldName: string): Promise<void> => {
    const handle = await runTransaction<FileSystemFileHandle | undefined>(
        'readonly',
        (store) => store.get(HANDLE_KEY),
        oldName,
    );
    if (handle && !(await loadHandle())) await saveHandle(handle);
};

export const clearHandle = (): Promise<undefined> =>
    runTransaction('readwrite', (store) => store.delete(HANDLE_KEY));

const READ_WRITE = { mode: 'readwrite' } as const;

export const hasPermission = async (handle: FileSystemFileHandle): Promise<boolean> =>
    (await handle.queryPermission(READ_WRITE)) === 'granted';

export const requestPermission = async (handle: FileSystemFileHandle): Promise<boolean> =>
    (await handle.requestPermission(READ_WRITE)) === 'granted';

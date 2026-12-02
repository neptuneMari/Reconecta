import { useCallback, useEffect, useRef, useState } from 'react';
import type { ContactRecord } from '../types/contact';
import {
    clearHandle,
    hasPermission,
    loadHandle,
    requestPermission,
    saveHandle,
} from '../services/handleStorage';
import {
    downloadSpreadsheet,
    pickExistingSpreadsheet,
    pickNewSpreadsheet,
    readSpreadsheet,
    supportsFileSystemAccess,
    writeSpreadsheet,
} from '../services/spreadsheet';

export type SyncStatus = 'disconnected' | 'needs-permission' | 'saving' | 'saved' | 'error';

interface UseSpreadsheetParams {
    records: ContactRecord[];
    isReady?: boolean;
    onImport: (records: ContactRecord[]) => void | Promise<unknown>;
}

interface WriteResult {
    handle: FileSystemFileHandle;
    records: ContactRecord[];
    retryCount: number;
    ok: boolean;
}

const WRITE_DELAY_MS = 400;

const isUserCancel = (error: unknown): boolean =>
    error instanceof DOMException && error.name === 'AbortError';

export const useSpreadsheet = ({ records, isReady = true, onImport }: UseSpreadsheetParams) => {
    const [handle, setHandle] = useState<FileSystemFileHandle | null>(null);
    const [rememberedHandle, setRememberedHandle] = useState<FileSystemFileHandle>();
    const [connectionStatus, setStatus] = useState<SyncStatus>('disconnected');
    const [retryCount, setRetryCount] = useState(0);
    const [lastWrite, setLastWrite] = useState<WriteResult | null>(null);
    const writeQueue = useRef<Promise<void>>(Promise.resolve());

    const connect = useCallback(
        async (selected: FileSystemFileHandle, shouldImport: boolean) => {
            if (shouldImport) await onImport(await readSpreadsheet(selected));

            setHandle(selected);
            setRememberedHandle(undefined);
            await saveHandle(selected).catch(() => undefined);
        },
        [onImport],
    );

    useEffect(() => {
        if (!isReady || !supportsFileSystemAccess()) return;

        let isCurrent = true;

        const restore = async () => {
            const saved = await loadHandle();
            if (!saved || !isCurrent) return;

            if (await hasPermission(saved)) {
                await connect(saved, true);
            } else {
                setRememberedHandle(saved);
                setStatus('needs-permission');
            }
        };

        restore().catch(() => isCurrent && setStatus('disconnected'));

        return () => {
            isCurrent = false;
        };
    }, [connect, isReady]);

    useEffect(() => {
        if (!handle || !isReady) return;

        let isCurrent = true;
        const finish = (ok: boolean) => {
            if (isCurrent) setLastWrite({ handle, records, retryCount, ok });
        };

        const timer = setTimeout(() => {
            writeQueue.current = writeQueue.current
                .then(() => (isCurrent ? writeSpreadsheet(handle, records) : undefined))
                .then(
                    () => finish(true),
                    () => finish(false),
                );
        }, WRITE_DELAY_MS);

        return () => {
            isCurrent = false;
            clearTimeout(timer);
        };
    }, [handle, records, retryCount, isReady]);

    const isLastWriteCurrent =
        lastWrite?.handle === handle && lastWrite.records === records && lastWrite.retryCount === retryCount;
    const status: SyncStatus = !handle
        ? connectionStatus
        : isLastWriteCurrent
          ? lastWrite.ok
              ? 'saved'
              : 'error'
          : 'saving';

    useEffect(() => {
        if (status !== 'saving') return;

        const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [status]);

    const connectNew = useCallback(async () => {
        try {
            await connect(await pickNewSpreadsheet(), false);
        } catch (error) {
            if (!isUserCancel(error)) setStatus('error');
        }
    }, [connect]);

    const connectExisting = useCallback(async () => {
        try {
            await connect(await pickExistingSpreadsheet(), true);
        } catch (error) {
            if (!isUserCancel(error)) setStatus('error');
        }
    }, [connect]);

    const reconnect = useCallback(async () => {
        if (!rememberedHandle) return;

        try {
            if (await requestPermission(rememberedHandle)) {
                await connect(rememberedHandle, true);
            }
        } catch {
            setStatus('error');
        }
    }, [rememberedHandle, connect]);

    const disconnect = useCallback(() => {
        setHandle(null);
        setRememberedHandle(undefined);
        setStatus('disconnected');
        clearHandle().catch(() => undefined);
    }, []);

    const retry = useCallback(() => setRetryCount((count) => count + 1), []);

    const download = useCallback(() => downloadSpreadsheet(records), [records]);

    return {
        isSupported: supportsFileSystemAccess(),
        fileName: handle?.name,
        rememberedFileName: rememberedHandle?.name,
        status,
        connectNew,
        connectExisting,
        reconnect,
        disconnect,
        retry,
        download,
    };
};

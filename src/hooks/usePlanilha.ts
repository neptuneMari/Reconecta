import { useCallback, useEffect, useRef, useState } from 'react';
import type { Cliente } from '../types/cliente';
import {
    clearHandle,
    hasPermission,
    loadHandle,
    requestPermission,
    saveHandle,
} from '../services/handleStorage';
import {
    downloadPlanilha,
    pickPlanilhaExistente,
    pickNovaPlanilha,
    readPlanilha,
    supportsFileSystemAccess,
    writePlanilha,
} from '../services/planilha';

export type SyncStatus = 'disconnected' | 'needs-permission' | 'saving' | 'saved' | 'error';

interface UsePlanilhaParams {
    clientes: Cliente[];
    isReady?: boolean;
    onImport: (clientes: Cliente[]) => void | Promise<unknown>;
}

interface WriteResult {
    handle: FileSystemFileHandle;
    clientes: Cliente[];
    retryCount: number;
    ok: boolean;
}

const WRITE_DELAY_MS = 400;

const isUserCancel = (error: unknown): boolean =>
    error instanceof DOMException && error.name === 'AbortError';

export const usePlanilha = ({ clientes, isReady = true, onImport }: UsePlanilhaParams) => {
    const [handle, setHandle] = useState<FileSystemFileHandle | null>(null);
    const [rememberedHandle, setRememberedHandle] = useState<FileSystemFileHandle>();
    const [connectionStatus, setStatus] = useState<SyncStatus>('disconnected');
    const [retryCount, setRetryCount] = useState(0);
    const [lastWrite, setLastWrite] = useState<WriteResult | null>(null);
    const writeQueue = useRef<Promise<void>>(Promise.resolve());

    const connect = useCallback(
        async (selected: FileSystemFileHandle, shouldImport: boolean) => {
            if (shouldImport) await onImport(await readPlanilha(selected));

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
            if (isCurrent) setLastWrite({ handle, clientes, retryCount, ok });
        };

        const timer = setTimeout(() => {
            writeQueue.current = writeQueue.current
                .then(() => (isCurrent ? writePlanilha(handle, clientes) : undefined))
                .then(
                    () => finish(true),
                    () => finish(false),
                );
        }, WRITE_DELAY_MS);

        return () => {
            isCurrent = false;
            clearTimeout(timer);
        };
    }, [handle, clientes, retryCount, isReady]);

    const isLastWriteCurrent =
        lastWrite?.handle === handle &&
        lastWrite.clientes === clientes &&
        lastWrite.retryCount === retryCount;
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
            await connect(await pickNovaPlanilha(), false);
        } catch (error) {
            if (!isUserCancel(error)) setStatus('error');
        }
    }, [connect]);

    const connectExisting = useCallback(async () => {
        try {
            await connect(await pickPlanilhaExistente(), true);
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

    const download = useCallback(() => downloadPlanilha(clientes), [clientes]);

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

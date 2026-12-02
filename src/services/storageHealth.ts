import { useSyncExternalStore } from 'react';

let failingKeys: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export const reportStorageWrite = (key: string, ok: boolean): void => {
    if (ok === !failingKeys.has(key)) return;

    const next = new Set(failingKeys);
    if (ok) next.delete(key);
    else next.add(key);
    failingKeys = next;
    emit();
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useStorageFailure = (): boolean => useSyncExternalStore(subscribe, () => failingKeys.size > 0);

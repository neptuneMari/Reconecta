import { useEffect, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { reportStorageWrite } from '../services/storageHealth';

const readStored = <T>(key: string, parse: (saved: string | null) => T): T => {
    try {
        return parse(localStorage.getItem(key));
    } catch {
        return parse(null);
    }
};

export const useStoredState = <T>(
    key: string,
    parse: (saved: string | null) => T,
    mergeIncoming?: (current: T, incoming: T) => T,
): [T, Dispatch<SetStateAction<T>>] => {
    const [value, setValue] = useState<T>(() => readStored(key, parse));
    const fromOtherTab = useRef<string | null | undefined>(undefined);
    const latestValue = useRef(value);

    useLayoutEffect(() => {
        latestValue.current = value;
    }, [value]);

    useEffect(() => {
        if (fromOtherTab.current !== undefined) {
            const incomingValue = fromOtherTab.current;
            fromOtherTab.current = undefined;
            if (JSON.stringify(value) === incomingValue) return;
        }
        try {
            localStorage.setItem(key, JSON.stringify(value));
            reportStorageWrite(key, true);
        } catch {
            reportStorageWrite(key, false);
        }
    }, [key, value]);

    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.storageArea !== localStorage || (event.key !== null && event.key !== key)) return;
            const incoming = readStored(key, parse);
            const merged =
                event.key === null || !mergeIncoming
                    ? incoming
                    : mergeIncoming(latestValue.current, incoming);
            const mergedSerialized = JSON.stringify(merged);
            if (
                event.key !== null &&
                mergeIncoming &&
                mergedSerialized !== event.newValue &&
                mergedSerialized === JSON.stringify(latestValue.current)
            ) {
                try {
                    localStorage.setItem(key, mergedSerialized);
                    reportStorageWrite(key, true);
                } catch {
                    reportStorageWrite(key, false);
                }
                return;
            }
            fromOtherTab.current = event.newValue;
            setValue(merged);
        };

        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [key, parse, mergeIncoming]);

    return [value, setValue];
};

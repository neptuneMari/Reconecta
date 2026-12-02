import { useCallback, useSyncExternalStore } from 'react';

const supportsMatchMedia = (): boolean =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function';

export const useMediaQuery = (query: string): boolean => {
    const subscribe = useCallback(
        (onChange: () => void) => {
            if (!supportsMatchMedia()) return () => undefined;

            const media = window.matchMedia(query);
            media.addEventListener('change', onChange);
            return () => media.removeEventListener('change', onChange);
        },
        [query],
    );

    return useSyncExternalStore(
        subscribe,
        () => supportsMatchMedia() && window.matchMedia(query).matches,
        () => false,
    );
};

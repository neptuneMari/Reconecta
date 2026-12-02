import { useEffect, useRef } from 'react';

export const useKeyDown = (handler: (event: KeyboardEvent) => void) => {
    const handlerRef = useRef(handler);

    useEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        const listener = (event: KeyboardEvent) => handlerRef.current(event);
        window.addEventListener('keydown', listener);
        return () => window.removeEventListener('keydown', listener);
    }, []);
};

import { useCallback, useEffect, useRef, useState } from 'react';

export const useSavedFlag = (duration = 2500) => {
    const [isSaved, setIsSaved] = useState(false);
    const timer = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(timer.current), []);
    const markSaved = useCallback(() => {
        window.clearTimeout(timer.current);
        setIsSaved(true);
        timer.current = window.setTimeout(() => setIsSaved(false), duration);
    }, [duration]);
    return { isSaved, markSaved };
};

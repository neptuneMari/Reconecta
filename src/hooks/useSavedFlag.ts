import { useEffect, useState } from 'react';

export const useSavedFlag = (duration = 2500) => {
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        if (!isSaved) return;
        const timer = window.setTimeout(() => setIsSaved(false), duration);
        return () => window.clearTimeout(timer);
    }, [isSaved, duration]);

    return { isSaved, markSaved: () => setIsSaved(true) };
};

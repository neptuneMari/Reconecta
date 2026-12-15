import { useEffect, useState } from 'react';

export const useAgora = (intervalo = 60_000): Date => {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), intervalo);
        return () => window.clearInterval(timer);
    }, [intervalo]);
    return now;
};

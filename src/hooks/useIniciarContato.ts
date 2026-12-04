import { useEffect, useState } from 'react';
import type { FlowPrefill } from './useFluxoContato';

const focusFlowCard = () => {
    const card = document.getElementById('cadastro');
    card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    card?.querySelector('input')?.focus({ preventScroll: true });
};

export const useIniciarContato = (showHome: () => void) => {
    const [prefill, setPrefill] = useState<FlowPrefill>();
    const [flowKey, setFlowKey] = useState(0);

    useEffect(() => {
        if (flowKey === 0) return;
        const frame = requestAnimationFrame(focusFlowCard);
        return () => cancelAnimationFrame(frame);
    }, [flowKey]);

    const openFlow = (data?: FlowPrefill) => {
        setPrefill(data);
        setFlowKey((key) => key + 1);
        showHome();
    };

    return { prefill, flowKey, openFlow, clearPrefill: () => setPrefill(undefined) };
};

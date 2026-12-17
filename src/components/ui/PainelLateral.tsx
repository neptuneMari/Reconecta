import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Backdrop, Painel } from './PainelLateral.styles';

interface PainelLateralProps {
    label: string;
    onClose: () => void;
    children: ReactNode;
}

export const PainelLateral = ({ label, onClose, children }: PainelLateralProps) => {
    const painelRef = useRef<HTMLDivElement>(null);

    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const anterior = document.activeElement as HTMLElement | null;
        painelRef.current?.focus();
        const handleKey = (event: KeyboardEvent) => {
            const janelas = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
            if (event.key === 'Escape' && janelas.length <= 1) closeRef.current();
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            anterior?.focus?.();
        };
    }, []);

    return createPortal(
        <>
            <Backdrop onClick={onClose} aria-hidden="true" />
            <Painel ref={painelRef} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
                {children}
            </Painel>
        </>,
        document.body,
    );
};

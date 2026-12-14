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

    useEffect(() => {
        const anterior = document.activeElement as HTMLElement | null;
        painelRef.current?.focus();
        const handleKey = (event: KeyboardEvent) => {
            // Com uma janela aberta por cima (ex.: agendar retorno), o Esc fecha só ela.
            const janelas = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
            if (event.key === 'Escape' && janelas.length <= 1) onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            anterior?.focus?.();
        };
    }, [onClose]);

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

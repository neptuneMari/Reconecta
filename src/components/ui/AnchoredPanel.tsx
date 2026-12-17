import { useEffect, useId, useRef, type ReactNode } from 'react';
import styled, { keyframes } from 'styled-components';
const enter = keyframes`from { opacity:0; transform:translateY(-4px) scale(.98); } to { opacity:1; transform:none; }`;
const Anchor = styled.div`
    position: relative;
    min-width: 0;
`;
const Panel = styled.div`
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 40;
    width: min(340px, calc(100vw - 40px));
    padding: 16px;
    max-height: min(420px, 65dvh);
    overflow-y: auto;
    overscroll-behavior: contain;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    box-shadow: ${({ theme }) => theme.elevation.overlay};
    transform-origin: top right;
    animation: ${enter} 180ms cubic-bezier(0.16, 1, 0.3, 1);
    @media (max-width: 600px) {
        right: auto;
        left: 0;
    }
    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;
export function AnchoredPanel({
    open,
    onClose,
    label,
    trigger,
    children,
}: {
    open: boolean;
    onClose: () => void;
    label: string;
    trigger: (id: string) => ReactNode;
    children: ReactNode;
}) {
    const id = useId();
    const root = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const close = useRef(onClose);
    useEffect(() => {
        close.current = onClose;
    });
    useEffect(() => {
        if (!open) return;
        const focus = () => root.current?.querySelector('button')?.focus();
        panel.current?.querySelector<HTMLElement>('input,button')?.focus();
        const outside = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) close.current();
        };
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                close.current();
                focus();
            }
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', key);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', key);
        };
    }, [open]);
    return (
        <Anchor ref={root}>
            {trigger(id)}
            {open && (
                <Panel ref={panel} id={id} role="dialog" aria-label={label}>
                    {children}
                </Panel>
            )}
        </Anchor>
    );
}

import * as Dialog from '@radix-ui/react-dialog';
import styled, { keyframes, css } from 'styled-components';
import { Tooltip } from './Tooltip';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const zoom = keyframes`from { opacity: 0; transform: translate(-50%, -50%) scale(.95); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); }`;
const slide = keyframes`from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); }`;
const fadeOut = keyframes`from { opacity: 1; } to { opacity: 0; }`;
const zoomOut = keyframes`from { opacity: 1; transform: translate(-50%, -50%) scale(1); } to { opacity: 0; transform: translate(-50%, -50%) scale(.95); }`;
const slideOut = keyframes`from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(100%); }`;
const Overlay = styled(Dialog.Overlay)`
    position: fixed;
    inset: 0;
    background: #0008;
    z-index: 1000;
    backdrop-filter: blur(4px);
    animation: ${fade} 200ms ease-out;
    &[data-state='closed'] {
        animation: ${fadeOut} 150ms ease-in;
    }
`;
const Content = styled(Dialog.Content)<{ $drawer: boolean }>`
    position: fixed;
    z-index: 1001;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    top: ${({ $drawer }) => ($drawer ? '0' : '50%')};
    right: ${({ $drawer }) => ($drawer ? '0' : 'auto')};
    left: ${({ $drawer }) => ($drawer ? 'auto' : '50%')};
    transform: ${({ $drawer }) => ($drawer ? 'none' : 'translate(-50%, -50%)')};
    width: min(
        calc(100vw - ${({ $drawer }) => ($drawer ? '0px' : '24px')}),
        ${({ $drawer }) => ($drawer ? '780px' : '560px')}
    );
    max-height: ${({ $drawer }) => ($drawer ? '100dvh' : 'calc(100dvh - 32px)')};
    height: ${({ $drawer }) => ($drawer ? '100dvh' : 'auto')};
    overflow: auto;
    padding: 24px;
    border-radius: ${({ $drawer }) => ($drawer ? '0' : '12px')};
    border: 1px solid ${({ theme }) => theme.colors.border};
    box-shadow: ${({ theme }) => theme.elevation.overlay};
    overscroll-behavior: contain;
    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 16px;
    }
    animation: ${({ $drawer }) =>
            $drawer
                ? css`
                      ${slide} 250ms
                  `
                : css`
                      ${zoom} 200ms
                  `}
        cubic-bezier(0.16, 1, 0.3, 1);
    &[data-state='closed'] {
        animation: ${({ $drawer }) =>
                $drawer
                    ? css`
                          ${slideOut} 150ms
                      `
                    : css`
                          ${zoomOut} 150ms
                      `}
            ease-in;
    }
`;
const Header = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    & h2 {
        margin: 0;
        font-size: 1.25rem;
        line-height: 1.3;
        overflow-wrap: anywhere;
    }
`;
const Close = styled(Dialog.Close)`
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    flex-shrink: 0;
    padding: 8px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    &:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
`;
export function Modal({
    title,
    children,
    onClose,
    drawer = false,
}: {
    title: string;
    children: ReactNode;
    onClose: () => void;
    drawer?: boolean;
}) {
    const [open, setOpen] = useState(true);
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);
    useEffect(() => {
        if (open) return;
        const reduced =
            document.documentElement.dataset.movimento === 'reduzido' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const timer = window.setTimeout(() => closeRef.current(), reduced ? 0 : 170);
        return () => window.clearTimeout(timer);
    }, [open]);
    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Portal>
                <Overlay />
                <Content $drawer={drawer} aria-describedby={undefined}>
                    <Header>
                        <Dialog.Title>{title}</Dialog.Title>
                        <Tooltip label="Fechar janela">
                            <Close aria-label="Fechar">
                                <X size={20} aria-hidden="true" />
                            </Close>
                        </Tooltip>
                    </Header>
                    {children}
                </Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

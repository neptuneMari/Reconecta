import { useEffect } from 'react';
import { Undo2, X } from 'lucide-react';
import styled from 'styled-components';
import { Button } from './Button';

const UNDO_SECONDS = 10;

const Toast = styled.div`
    position: fixed;
    left: 50%;
    bottom: 24px;
    z-index: 50;
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: calc(100vw - 32px);
    padding: 10px 10px 10px 18px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.inverse};
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    transform: translateX(-50%);

    p {
        margin: 0;
    }
`;

const Close = styled.button`
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: rgba(255, 255, 255, 0.8);
    cursor: pointer;

    &:hover {
        background: rgba(255, 255, 255, 0.12);
    }
`;

interface UndoToastProps {
    message: string;
    onUndo: () => void;
    onClose: () => void;
}

export const UndoToast = ({ message, onUndo, onClose }: UndoToastProps) => {
    useEffect(() => {
        const timer = window.setTimeout(onClose, UNDO_SECONDS * 1000);
        return () => window.clearTimeout(timer);
    }, [message, onClose]);

    return (
        <Toast role="status">
            <p>{message}</p>
            <Button $variant="secondary" onClick={onUndo}>
                <Undo2 size={16} aria-hidden="true" />
                Desfazer
            </Button>
            <Close onClick={onClose} aria-label="Fechar aviso">
                <X size={18} aria-hidden="true" />
            </Close>
        </Toast>
    );
};

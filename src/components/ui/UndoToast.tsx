import { useEffect } from 'react';
import { Undo2, X } from 'lucide-react';
import { Button } from './Button';
import { Toast, Close } from './UndoToast.styles';

const UNDO_SECONDS = 10;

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

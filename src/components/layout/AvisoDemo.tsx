import { useState } from 'react';
import { Info, LogOut, RotateCcw } from 'lucide-react';
import { exitDemo, restartDemo } from '../../services/demo';
import { Button } from '../ui/Button';
import { Bar, Actions } from './AvisoDemo.styles';

export const AvisoDemo = () => {
    const [isLeaving, setIsLeaving] = useState(false);

    return (
        <Bar aria-label="Modo demonstração" data-sem-impressao>
            <Info size={20} aria-hidden="true" />
            <p>
                <strong>Demonstração:</strong> clientes fictícios, separados dos seus dados. O WhatsApp abre
                sem destinatário.
            </p>
            <Actions>
                <Button $variant="ghost" onClick={() => void restartDemo()}>
                    <RotateCcw size={16} aria-hidden="true" />
                    Recomeçar
                </Button>
                <Button
                    $variant="secondary"
                    disabled={isLeaving}
                    onClick={() => {
                        setIsLeaving(true);
                        void exitDemo();
                    }}
                >
                    <LogOut size={16} aria-hidden="true" />
                    Sair da demonstração
                </Button>
            </Actions>
        </Bar>
    );
};

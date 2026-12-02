import { UserPlus } from 'lucide-react';
import type { ContactRecord } from '../../../types/contact';
import { formatNormalizedPhone } from '../../../utils/phone';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { StepCard } from '../../ui/StepCard';

interface DoneStepProps {
    step?: number;
    record?: ContactRecord;
    isSpreadsheetConnected: boolean;
    nextLabel?: string;
    onNext: () => void;
}

export const DoneStep = ({
    step = 4,
    record,
    isSpreadsheetConnected,
    nextLabel = 'Cadastrar próximo cliente',
    onNext,
}: DoneStepProps) => (
    <StepCard step={step} title="Cliente registrado">
        {record && (
            <Notice $tone="success" role="status">
                <p>
                    <strong>{record.name}</strong>
                    {record.phone && ` · ${formatNormalizedPhone(record.phone)}`}
                </p>
                <p>
                    Status: <strong>{record.status}</strong>
                    {record.email && ` (${record.email})`}
                </p>
            </Notice>
        )}

        {!isSpreadsheetConnected && (
            <Notice $tone="warning">
                <p>
                    O registro foi guardado neste navegador, mas nenhuma planilha está conectada. Conecte uma
                    no cartão “Planilha do Excel” para salvar no arquivo.
                </p>
            </Notice>
        )}

        <ButtonRow>
            <Button $size="lg" onClick={onNext} autoFocus>
                <UserPlus size={20} aria-hidden="true" />
                {nextLabel}
            </Button>
        </ButtonRow>
    </StepCard>
);

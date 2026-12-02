import { useState } from 'react';
import { Ban, FileDown, Send, X } from 'lucide-react';
import { CLIENT_RESPONSES, type ClientResponse, type ContactRecord } from '../../types/contact';
import { pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { BulkBar, SelectControl } from './BulkActions.styles';

interface BulkActionsProps {
    selected: ContactRecord[];
    onExport: (records: ContactRecord[]) => void;
    onSetResponse: (ids: string[], response: ClientResponse) => void;
    onOptOut: (ids: string[]) => void;
    onClear: () => void;
}

const toIds = (records: ContactRecord[]) => records.map(({ id }) => id);

export const BulkActions = ({ selected, onExport, onSetResponse, onOptOut, onClear }: BulkActionsProps) => {
    const [response, setResponse] = useState<ClientResponse>('Não interessado');
    const [isConfirmingOptOut, setIsConfirmingOptOut] = useState(false);

    const hasClientWithoutProposal = selected.some(({ response: current }) => current === undefined);
    const notBlocked = selected.filter(({ status }) => status !== 'Não deseja contato');

    const applyResponse = () => {
        onSetResponse(toIds(selected), response);
        onClear();
    };

    const confirmOptOut = () => {
        onOptOut(toIds(notBlocked));
        onClear();
        setIsConfirmingOptOut(false);
    };

    return (
        <>
            <BulkBar aria-label="Ações em lote">
                <strong>{pluralize(selected.length, 'cliente selecionado')}</strong>
                <Button $variant="secondary" onClick={() => onExport(selected)}>
                    <FileDown size={16} aria-hidden="true" />
                    Exportar
                </Button>
                <SelectControl
                    aria-label="Resposta para os clientes selecionados"
                    value={response}
                    disabled={hasClientWithoutProposal}
                    onChange={({ target }) => setResponse(target.value as ClientResponse)}
                >
                    {CLIENT_RESPONSES.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </SelectControl>
                {hasClientWithoutProposal && (
                    <small>Registre resposta só para clientes que já receberam proposta.</small>
                )}
                <Button $variant="secondary" disabled={hasClientWithoutProposal} onClick={applyResponse}>
                    <Send size={16} aria-hidden="true" />
                    Aplicar resposta
                </Button>
                <Button
                    $variant="ghost"
                    disabled={notBlocked.length === 0}
                    onClick={() => setIsConfirmingOptOut(true)}
                >
                    <Ban size={16} aria-hidden="true" />
                    Bloquear
                </Button>
                <Button $variant="ghost" aria-label="Limpar seleção" onClick={onClear}>
                    <X size={16} aria-hidden="true" />
                </Button>
            </BulkBar>
            {isConfirmingOptOut && (
                <Notice $tone="danger" role="alert">
                    <p>
                        Bloquear novos contatos com {pluralize(notBlocked.length, 'cliente')}? Essa ação não
                        envia mensagens e impedirá novos contatos com os clientes selecionados.
                    </p>
                    <Button onClick={confirmOptOut}>Confirmar bloqueio</Button>
                    <Button $variant="ghost" onClick={() => setIsConfirmingOptOut(false)}>
                        Cancelar
                    </Button>
                </Notice>
            )}
        </>
    );
};

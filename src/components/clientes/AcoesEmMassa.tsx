import { useState } from 'react';
import { Ban, FileDown, Send, X } from 'lucide-react';
import { RESPOSTAS_CLIENTE, type RespostaCliente, type Cliente } from '../../types/cliente';
import { pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { BulkBar, SelectControl } from './AcoesEmMassa.styles';

interface AcoesEmMassaProps {
    selected: Cliente[];
    onExport: (clientes: Cliente[]) => void;
    onSetResponse: (ids: string[], response: RespostaCliente) => void;
    onOptOut: (ids: string[]) => void;
    onClear: () => void;
}

const toIds = (clientes: Cliente[]) => clientes.map(({ id }) => id);

export const AcoesEmMassa = ({ selected, onExport, onSetResponse, onOptOut, onClear }: AcoesEmMassaProps) => {
    const [response, setResponse] = useState<RespostaCliente>('Não interessado');
    const [isConfirmingOptOut, setIsConfirmingOptOut] = useState(false);

    const hasClienteSemProposta = selected.some(({ response: current }) => current === undefined);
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
                    disabled={hasClienteSemProposta}
                    onChange={({ target }) => setResponse(target.value as RespostaCliente)}
                >
                    {RESPOSTAS_CLIENTE.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </SelectControl>
                {hasClienteSemProposta && (
                    <small>Registre resposta só para clientes que já receberam proposta.</small>
                )}
                <Button $variant="secondary" disabled={hasClienteSemProposta} onClick={applyResponse}>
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

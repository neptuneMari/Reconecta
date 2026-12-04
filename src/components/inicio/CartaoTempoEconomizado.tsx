import { useMemo, useState } from 'react';
import { Check, ClipboardCopy } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import {
    buildResumoDiario,
    buildTempoEconomizado,
    formatDuration,
    MINUTOS_ECONOMIZADOS_POR_CONTATO,
} from '../../utils/indicadores';
import { pluralize } from '../../utils/format';
import { Box, Big, Total, Note, CopyButton } from './CartaoTempoEconomizado.styles';

interface CartaoTempoEconomizadoProps {
    clientes: Cliente[];
}

export const CartaoTempoEconomizado = ({ clientes }: CartaoTempoEconomizadoProps) => {
    const saved = useMemo(() => buildTempoEconomizado(clientes), [clientes]);
    const [copied, setCopied] = useState(false);

    const copySummary = async () => {
        try {
            await navigator.clipboard.writeText(buildResumoDiario(clientes));
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
        } catch {
            setCopied(false);
        }
    };

    return (
        <Box aria-labelledby="time-saved-title">
            <h2 id="time-saved-title">Tempo economizado</h2>
            <Big>
                {formatDuration(saved.weekMinutes)}
                <small>nos últimos 7 dias, com {pluralize(saved.contatosSemana, 'contato')}</small>
            </Big>
            <Total>
                Desde o início: <strong>{formatDuration(saved.totalMinutes)}</strong> em{' '}
                {pluralize(saved.totalContatos, 'contato')}.
            </Total>
            <Note>
                Conta {MINUTOS_ECONOMIZADOS_POR_CONTATO} min por envio (achar o número, escrever, anotar).
            </Note>
            <CopyButton onClick={() => void copySummary()}>
                {copied ? (
                    <Check size={18} aria-hidden="true" />
                ) : (
                    <ClipboardCopy size={18} aria-hidden="true" />
                )}
                <span role="status">{copied ? 'Resumo copiado' : 'Copiar resumo do dia'}</span>
            </CopyButton>
        </Box>
    );
};

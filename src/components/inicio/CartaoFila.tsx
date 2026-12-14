import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { Cliente } from '../../types/cliente';
import { precisaLigar } from '../../utils/ligacoes';
import { getRetornos } from '../../utils/retornos';
import { getAgendadosVencidos } from '../../utils/agenda';
import { Box, Numbers, Ctas, Cta } from './CartaoFila.styles';

interface CartaoFilaProps {
    clientes: Cliente[];
    onOpenPendentes: () => void;
    onOpenRetornos: () => void;
    onOpenLigacoes: () => void;
    onStartFila: () => void;
    onStartFilaRetornos: () => void;
    onOpenAgenda: () => void;
}

interface NumeroProps {
    label: string;
    value: number;
    hint: string;
    onClick: () => void;
}

const Numero = ({ label, value, hint, onClick }: NumeroProps) => (
    <button
        type="button"
        onClick={onClick}
        disabled={value === 0}
        title={value > 0 ? hint : undefined}
        aria-label={`${label}: ${value}${value > 0 ? `. ${hint}` : ''}`}
    >
        <span>{label}</span>
        <strong>{value}</strong>
    </button>
);

export const CartaoFila = ({
    clientes,
    onOpenPendentes,
    onOpenRetornos,
    onOpenLigacoes,
    onStartFila,
    onStartFilaRetornos,
    onOpenAgenda,
}: CartaoFilaProps) => {
    const { notifications } = useConfiguracoes().configuracoes;
    const { followUpDays } = notifications;

    const { pending, followUps, toCall, scheduled } = useMemo(
        () => ({
            pending: clientes.filter(({ status }) => status === 'Pendente').length,
            // Quem tem dia marcado entra em "Retornos agendados", não aqui.
            followUps: getRetornos(clientes, notifications).filter(({ nextFollowUpAt }) => !nextFollowUpAt)
                .length,
            toCall: clientes.filter((cliente) => precisaLigar(cliente)).length,
            scheduled: getAgendadosVencidos(clientes).length,
        }),
        [clientes, notifications],
    );

    return (
        <Box aria-labelledby="queue-title">
            <h2 id="queue-title">Para contatar hoje</h2>
            <Numbers>
                <Numero
                    label="Pendentes"
                    value={pending}
                    hint="Ver lista de pendentes"
                    onClick={onOpenPendentes}
                />
                <Numero
                    label={`Sem resposta há ${followUpDays}+ dias`}
                    value={followUps}
                    hint="Ver quem está sem resposta"
                    onClick={onOpenRetornos}
                />
                {scheduled > 0 && (
                    <Numero
                        label="Retornos agendados"
                        value={scheduled}
                        hint="Ver na agenda quem pediu contato para hoje"
                        onClick={onOpenAgenda}
                    />
                )}
                {toCall > 0 && (
                    <Numero
                        label="Para ligar"
                        value={toCall}
                        hint="Ver quem precisa de ligação"
                        onClick={onOpenLigacoes}
                    />
                )}
            </Numbers>
            <Ctas>
                {pending > 0 && (
                    <Cta onClick={onStartFila}>
                        Contatar pendentes em sequência
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
                {followUps + scheduled > 0 && (
                    <Cta $outline={pending > 0} onClick={onStartFilaRetornos}>
                        Fazer os retornos em sequência
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
                {pending === 0 && followUps + scheduled === 0 && (
                    <Cta onClick={onOpenPendentes}>
                        Ver fila de contatos
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
            </Ctas>
        </Box>
    );
};

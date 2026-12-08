import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { Cliente } from '../../types/cliente';
import { precisaLigar } from '../../utils/ligacoes';
import { getRetornos } from '../../utils/retornos';
import { Box, Numbers, Ctas, Cta, Link } from './CartaoFila.styles';

interface CartaoFilaProps {
    clientes: Cliente[];
    onOpenPendentes: () => void;
    onOpenRetornos: () => void;
    onOpenLigacoes: () => void;
    onStartFila: () => void;
    onStartFilaRetornos: () => void;
}

export const CartaoFila = ({
    clientes,
    onOpenPendentes,
    onOpenRetornos,
    onOpenLigacoes,
    onStartFila,
    onStartFilaRetornos,
}: CartaoFilaProps) => {
    const { notifications } = useConfiguracoes().configuracoes;
    const { followUpDays } = notifications;

    const { pending, followUps, toCall } = useMemo(
        () => ({
            pending: clientes.filter(({ status }) => status === 'Pendente').length,
            followUps: getRetornos(clientes, notifications).length,
            toCall: clientes.filter((cliente) => precisaLigar(cliente)).length,
        }),
        [clientes, notifications],
    );

    return (
        <Box aria-labelledby="queue-title">
            <h2 id="queue-title">Para contatar hoje</h2>
            <Numbers>
                <div>
                    <dt>Pendentes</dt>
                    <dd>{pending}</dd>
                </div>
                <div>
                    <dt>Sem resposta há {followUpDays}+ dias</dt>
                    <dd>{followUps}</dd>
                </div>
                {toCall > 0 && (
                    <div>
                        <dt>Para ligar</dt>
                        <dd>{toCall}</dd>
                    </div>
                )}
            </Numbers>
            {pending > 0 && <Link onClick={onOpenPendentes}>Ver lista de pendentes</Link>}
            {followUps > 0 && <Link onClick={onOpenRetornos}>Ver quem está sem resposta</Link>}
            {toCall > 0 && <Link onClick={onOpenLigacoes}>Ver quem precisa de ligação</Link>}
            <Ctas>
                {pending > 0 && (
                    <Cta onClick={onStartFila}>
                        Contatar pendentes em sequência
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
                {followUps > 0 && (
                    <Cta $outline={pending > 0} onClick={onStartFilaRetornos}>
                        Retornar quem não respondeu
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
                {pending === 0 && followUps === 0 && (
                    <Cta onClick={onOpenPendentes}>
                        Ver fila de contatos
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
            </Ctas>
        </Box>
    );
};

import { useMemo } from 'react';
import { ArrowRight, Target } from 'lucide-react';
import { useSettings } from '../../context/useSettings';
import type { ContactRecord } from '../../types/contact';
import { getFollowUps } from '../../utils/followUps';
import { Box, Numbers, Ctas, Cta, Link } from './QueueCard.styles';

interface QueueCardProps {
    records: ContactRecord[];
    onOpenPending: () => void;
    onOpenFollowUps: () => void;
    onStartQueue: () => void;
    onStartFollowUpQueue: () => void;
}

export const QueueCard = ({
    records,
    onOpenPending,
    onOpenFollowUps,
    onStartQueue,
    onStartFollowUpQueue,
}: QueueCardProps) => {
    const { notifications } = useSettings().settings;
    const { followUpDays } = notifications;

    const { pending, followUps } = useMemo(
        () => ({
            pending: records.filter(({ status }) => status === 'Pendente').length,
            followUps: getFollowUps(records, notifications).length,
        }),
        [records, notifications],
    );

    return (
        <Box aria-labelledby="queue-title">
            <Target size={44} aria-hidden="true" />
            <h2 id="queue-title">Organização e mais resultados para o seu dia</h2>
            <Numbers>
                <div>
                    <dt>Pendentes</dt>
                    <dd>{pending}</dd>
                </div>
                <div>
                    <dt>Sem resposta há {followUpDays}+ dias</dt>
                    <dd>{followUps}</dd>
                </div>
            </Numbers>
            {pending > 0 && <Link onClick={onOpenPending}>Ver lista de pendentes</Link>}
            {followUps > 0 && <Link onClick={onOpenFollowUps}>Ver quem está sem resposta</Link>}
            <Ctas>
                {pending > 0 && (
                    <Cta onClick={onStartQueue}>
                        Contatar pendentes em sequência
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
                {followUps > 0 && (
                    <Cta $outline={pending > 0} onClick={onStartFollowUpQueue}>
                        Retornar quem não respondeu
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
                {pending === 0 && followUps === 0 && (
                    <Cta onClick={onOpenPending}>
                        Ver fila de contatos
                        <ArrowRight size={18} aria-hidden="true" />
                    </Cta>
                )}
            </Ctas>
        </Box>
    );
};

import { CalendarClock, MessageCircle, Send, ThumbsUp } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useAgora } from '../../hooks/useAgora';
import type { Cliente } from '../../types/cliente';
import { countEnviadosHoje } from '../../utils/envio';
import { getAgendadosVencidos } from '../../utils/agenda';
import { Metric, Metrics, Tile, Limit, Track } from './ResumoOperacao.styles';

export function ResumoOperacao({
    clientes,
    onOpenAgenda,
    onOpenInteressados,
    onOpenRelatorios,
}: {
    clientes: Cliente[];
    onOpenAgenda: () => void;
    onOpenInteressados: () => void;
    onOpenRelatorios: () => void;
}) {
    const { dailyLimit } = useConfiguracoes().configuracoes.notifications;
    const now = useAgora();
    const sent = countEnviadosHoje(clientes, now);
    const metrics = [
        {
            label: 'WhatsApp hoje',
            value: sent,
            icon: MessageCircle,
            color: '#16A34A',
            action: onOpenRelatorios,
        },
        {
            label: 'Retornos até hoje',
            value: getAgendadosVencidos(clientes, now).length,
            icon: CalendarClock,
            color: '#D97706',
            action: onOpenAgenda,
        },
        {
            label: 'Interessados',
            value: clientes.filter((c) => c.response === 'Interessado').length,
            icon: ThumbsUp,
            color: '#2563EB',
            action: onOpenInteressados,
        },
        {
            label: 'Encaminhados',
            value: clientes.filter((c) => c.response === 'Encaminhado ao especialista').length,
            icon: Send,
            color: '#8B5CF6',
            action: undefined,
        },
    ];
    return (
        <>
            <Metrics>
                {metrics.map(({ label, value, icon: Icon, color, action }) => (
                    <Metric key={label} as={action ? 'button' : 'div'} onClick={action}>
                        <Tile $color={color}>
                            <Icon size={21} aria-hidden="true" />
                        </Tile>
                        <div>
                            <small>{label}</small>
                            <strong>{value}</strong>
                        </div>
                    </Metric>
                ))}
            </Metrics>
            <Limit>
                <div>
                    <strong>Limite diário de WhatsApp</strong>
                    <small>
                        {dailyLimit > 0
                            ? `${sent} de ${dailyLimit} mensagens registradas`
                            : `${sent} mensagens registradas · sem limite configurado`}
                    </small>
                </div>
                {dailyLimit > 0 && (
                    <Track
                        value={Math.min(sent, dailyLimit)}
                        max={dailyLimit}
                        aria-label="Uso do limite diário de WhatsApp"
                        $reached={sent >= dailyLimit}
                    />
                )}
                {dailyLimit > 0 && sent >= dailyLimit && <small role="status">Limite diário atingido.</small>}
            </Limit>
        </>
    );
}

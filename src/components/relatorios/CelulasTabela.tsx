import type { ReactNode } from 'react';
import { Clock3, Mail, MessageCircle, Phone } from 'lucide-react';
import { theme } from '../../styles/theme';
import { Avatar } from '../ui/Avatar';
import { Meter, Chip, Person } from './CelulasTabela.styles';

export const MedidorTaxa = ({ rate }: { rate: number }) => (
    <Meter>
        <i aria-hidden="true">
            <b style={{ width: `${Math.min(100, rate)}%` }} />
        </i>
        <strong>{rate}%</strong>
    </Meter>
);

export const CanalChip = ({ channel }: { channel: string }) => {
    const Icon = channel === 'WhatsApp' ? MessageCircle : channel === 'E-mail' ? Mail : Phone;
    return (
        <Chip $background={theme.colors.surfaceMuted} $color={theme.colors.text}>
            <Icon size={13} aria-hidden="true" />
            {channel}
        </Chip>
    );
};

const DAY = 24 * 60 * 60 * 1000;

const toneForDays = (days: number) => {
    if (days >= 14) return { background: theme.colors.primarySoft, color: 'light-dark(#B3261E, #F28B82)' };
    if (days >= 7) return { background: theme.colors.warningBg, color: theme.colors.warning };
    return { background: theme.colors.surfaceMuted, color: theme.colors.muted };
};

export const EsperaChip = ({ since, now }: { since: string; now: Date }) => {
    const days = Math.max(0, Math.floor((now.getTime() - new Date(since).getTime()) / DAY));
    const { background, color } = toneForDays(days);
    const label = days === 0 ? 'hoje' : days === 1 ? 'há 1 dia' : `há ${days} dias`;

    return (
        <Chip $background={background} $color={color}>
            <Clock3 size={13} aria-hidden="true" />
            {label}
        </Chip>
    );
};

export const ClienteCelula = ({ name, children }: { name: string; children: ReactNode }) => (
    <Person>
        <Avatar name={name} size={28} />
        {children}
    </Person>
);

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Empty } from './CartaoRelatorio.styles';

interface CartaoRelatorioProps {
    id: string;
    title: string;
    subtitle?: string;
    icon: LucideIcon;
    tone?: 'soft' | 'dark';
    action?: ReactNode;
    emptyMessage?: string;
    isEmpty?: boolean;
    children: ReactNode;
}

export const CartaoRelatorio = ({
    id,
    title,
    subtitle,
    icon: Icon,
    tone = 'soft',
    action,
    emptyMessage,
    isEmpty = false,
    children,
}: CartaoRelatorioProps) => (
    <Card aria-labelledby={id}>
        <CardHeader
            titleId={id}
            title={title}
            subtitle={subtitle}
            action={action}
            icon={
                <IconTile $tone={tone}>
                    <Icon size={22} aria-hidden="true" />
                </IconTile>
            }
        />
        {isEmpty ? <Empty>{emptyMessage}</Empty> : children}
    </Card>
);

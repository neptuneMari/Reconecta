import type { ReactNode } from 'react';
import { Action, Header } from './Card.styles';

export { Card, IconTile } from './Card.styles';

interface CardHeaderProps {
    icon: ReactNode;
    title: string;
    titleId: string;
    subtitle?: ReactNode;
    action?: ReactNode;
}

export const CardHeader = ({ icon, title, titleId, subtitle, action }: CardHeaderProps) => (
    <Header>
        {icon}
        <div>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <Action>{action}</Action>}
    </Header>
);

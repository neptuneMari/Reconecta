import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Actions, Header, Tile } from './PageHeader.styles';

interface PageHeaderProps {
    title: string;
    description: string;
    icon: LucideIcon;
    actions?: ReactNode;
}

export const PageHeader = ({ title, description, icon: Icon, actions }: PageHeaderProps) => (
    <Header>
        <Tile aria-hidden="true">
            <Icon size={26} strokeWidth={2.1} />
        </Tile>
        <div>
            <h1>{title}</h1>
            <p>{description}</p>
        </div>
        {actions && <Actions>{actions}</Actions>}
    </Header>
);

import type { LucideIcon } from 'lucide-react';
import { Header, Tile } from './PageHeader.styles';

interface PageHeaderProps {
    title: string;
    description: string;
    icon: LucideIcon;
}

export const PageHeader = ({ title, description, icon: Icon }: PageHeaderProps) => (
    <Header>
        <Tile aria-hidden="true">
            <Icon size={24} />
        </Tile>
        <div>
            <h1>{title}</h1>
            <p>{description}</p>
        </div>
    </Header>
);

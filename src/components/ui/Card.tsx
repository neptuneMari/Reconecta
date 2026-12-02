import type { ReactNode } from 'react';
import styled from 'styled-components';

export const Card = styled.section`
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    box-shadow: ${({ theme }) => theme.shadow};
    padding: 22px;
`;

const Header = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.md};
        font-weight: 700;
        white-space: nowrap;
    }

    p {
        margin: 2px 0 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

const Action = styled.div`
    margin-left: auto;
`;

export const IconTile = styled.span<{ $tone?: 'red' | 'green' | 'dark' | 'soft' }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $tone = 'soft' }) =>
        ({
            red: theme.colors.primary,
            green: theme.colors.excel,
            dark: theme.colors.ink,
            soft: theme.colors.primarySoft,
        })[$tone]};
    color: ${({ theme, $tone = 'soft' }) => ($tone === 'soft' ? theme.colors.primary : theme.colors.inverse)};
`;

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

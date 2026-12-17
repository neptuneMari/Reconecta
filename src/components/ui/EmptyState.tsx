import type { ReactNode } from 'react';
import styled from 'styled-components';
const Area = styled.div`
    display: grid;
    justify-items: center;
    gap: 10px;
    text-align: center;
    padding: clamp(24px, 5vw, 40px) 16px;
    color: ${({ theme }) => theme.colors.muted};
    small {
        max-width: 42ch;
        line-height: 1.6;
        overflow-wrap: anywhere;
    }
    strong {
        font-size: 1rem;
        overflow-wrap: anywhere;
        color: ${({ theme }) => theme.colors.text};
    }
`;
const Icone = styled.div`
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};
`;
export function EmptyState({
    icon,
    title,
    hint,
    action,
}: {
    icon: ReactNode;
    title: string;
    hint?: string;
    action?: ReactNode;
}) {
    return (
        <Area>
            <Icone aria-hidden="true">{icon}</Icone>
            <strong role="status">{title}</strong>
            {hint && <small>{hint}</small>}
            {action}
        </Area>
    );
}

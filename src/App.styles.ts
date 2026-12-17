import styled, { keyframes } from 'styled-components';

export const Shell = styled.div<{ $collapsed: boolean }>`
    display: grid;
    grid-template-columns:
        ${({ theme, $collapsed }) => ($collapsed ? theme.sidebarCollapsedWidth : theme.sidebarWidth)}
        minmax(0, 1fr);
    min-height: 100vh;
    min-height: 100dvh;
    gap: 8px;
    padding: 8px;
    transition: grid-template-columns 250ms cubic-bezier(0.16, 1, 0.3, 1);

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        grid-template-columns: minmax(0, 1fr);
        padding: 0;
        gap: 0;
    }

    @media print {
        display: block;
    }
`;

export const Workspace = styled.div`
    min-width: 0;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surface};
    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        border-radius: 0;
        border-inline: 0;
    }
`;

export const Main = styled.main`
    min-width: 0;
    padding: 0 24px 32px;
    overflow-wrap: anywhere;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        padding: 0 16px 32px;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 0 12px 24px;
    }
`;

const pageEnter = keyframes`
    from { opacity: 0.75; }
    to { opacity: 1; }
`;

export const PageContent = styled.div`
    min-width: 0;
    animation: ${pageEnter} ${({ theme }) => theme.motion.fast} ease-out;
    @media (prefers-reduced-motion: reduce), print {
        animation: none;
    }
`;

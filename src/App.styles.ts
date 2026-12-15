import styled from 'styled-components';

export const Shell = styled.div<{ $collapsed: boolean }>`
    display: grid;
    grid-template-columns:
        ${({ theme, $collapsed }) => ($collapsed ? theme.sidebarCollapsedWidth : theme.sidebarWidth)}
        minmax(0, 1fr);
    min-height: 100vh;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        grid-template-columns: minmax(0, 1fr);
    }

    @media print {
        display: block;
    }
`;

export const Main = styled.main`
    padding: 0 32px 40px;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        padding: 0 16px 32px;
    }
`;

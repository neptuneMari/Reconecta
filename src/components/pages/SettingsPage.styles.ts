import styled from 'styled-components';

export const Layout = styled.div`
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    align-items: start;
    gap: 24px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const TabList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        flex-direction: row;
        overflow-x: auto;
    }
`;

export const TabButton = styled.button<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.surface)};
    color: ${({ theme }) => theme.colors.text};
    text-align: left;
    cursor: pointer;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        white-space: nowrap;
    }

    svg {
        flex-shrink: 0;
        color: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.muted)};
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};

        @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
            display: none;
        }
    }
`;

export const PanelTitle = styled.h2`
    margin: 0 0 18px;
    font-size: ${({ theme }) => theme.fontSize.lg};
`;

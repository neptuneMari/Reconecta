import styled from 'styled-components';

export const Layout = styled.div`
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr);
    align-items: start;
    gap: 20px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const TabList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    section {
        display: grid;
        gap: 3px;
    }
    padding: 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface};

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        section {
            display: flex;
            flex-wrap: wrap;
        }
    }
`;

export const TabButton = styled.button<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid transparent;
    width: 100%;
    transition:
        background 150ms ease,
        border-color 150ms ease;
    &:hover {
        border-color: ${({ theme }) => theme.colors.border};
    }
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : 'transparent')};
    color: ${({ theme }) => theme.colors.text};
    text-align: left;
    cursor: pointer;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        width: auto;
        flex: 1 1 150px;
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
    margin: 0 0 5px;
    font-size: ${({ theme }) => theme.fontSize.lg};
`;

export const GroupTitle = styled.h3`
    margin: 6px 12px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: ${({ theme }) => theme.colors.muted};
`;
export const SettingsSearch = styled.label`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 10px;
    color: ${({ theme }) => theme.colors.muted};
    background: ${({ theme }) => theme.colors.surface};
    input {
        min-width: 0;
        width: 100%;
        border: 0;
        background: transparent;
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
    }
    &:focus-within {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
    }
`;
export const PanelDescription = styled.p`
    margin: 0 0 24px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
`;

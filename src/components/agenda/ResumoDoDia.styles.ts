import styled from 'styled-components';
import { tons, type Tom } from './Planner.styles';

export const Bloco = styled.div<{ $tone: Tom }>`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    border-left: 4px solid ${({ theme, $tone }) => tons(theme)[$tone].strong};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $tone }) => tons(theme)[$tone].background};
    font-size: ${({ theme }) => theme.fontSize.sm};

    > svg {
        flex-shrink: 0;
        margin-top: 1px;
        color: ${({ theme, $tone }) => tons(theme)[$tone].strong};
    }

    > div {
        display: grid;
        gap: 4px;
        min-width: 0;
    }

    strong {
        color: ${({ theme, $tone }) => tons(theme)[$tone].text};
    }
`;

export const Horarios = styled.ul`
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;

    time {
        display: inline-block;
        min-width: 48px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

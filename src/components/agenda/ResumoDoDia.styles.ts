import styled from 'styled-components';
import { tons, type Tom } from './Planner.styles';

export const Bloco = styled.div<{ $tom: Tom }>`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    border-left: 4px solid ${({ theme, $tom }) => tons(theme)[$tom].strong};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $tom }) => tons(theme)[$tom].background};
    font-size: ${({ theme }) => theme.fontSize.sm};

    > svg {
        flex-shrink: 0;
        margin-top: 1px;
        color: ${({ theme, $tom }) => tons(theme)[$tom].strong};
    }

    > div {
        display: grid;
        gap: 4px;
        min-width: 0;
    }

    strong {
        color: ${({ theme, $tom }) => tons(theme)[$tom].text};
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

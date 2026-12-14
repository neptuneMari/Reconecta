import styled from 'styled-components';
import { hachurado } from './Planner.styles';

export const Strip = styled.div`
    display: flex;
    gap: 8px;
    overflow-x: auto;
    margin-bottom: 16px;
    padding: 4px 2px 8px;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
`;

export const StripDay = styled.button<{ $selected: boolean; $today: boolean; $holiday: boolean }>`
    display: grid;
    justify-items: center;
    flex: 0 0 56px;
    gap: 2px;
    padding: 8px 0;
    border: 1px solid ${({ theme, $today }) => ($today ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $selected }) => ($selected ? theme.colors.ink : theme.colors.surface)};
    color: ${({ theme, $selected }) => ($selected ? theme.colors.inverse : theme.colors.text)};
    font: inherit;
    scroll-snap-align: center;
    cursor: pointer;
    ${({ $holiday, $selected }) => $holiday && !$selected && hachurado}

    span {
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-transform: uppercase;
        opacity: 0.75;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    i {
        min-width: 20px;
        height: 18px;
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme }) => theme.colors.primary};
        color: ${({ theme }) => theme.colors.inverse};
        font-size: 0.7rem;
        font-style: normal;
        font-weight: 700;
        line-height: 18px;
        text-align: center;
    }

    i:empty {
        visibility: hidden;
    }
`;

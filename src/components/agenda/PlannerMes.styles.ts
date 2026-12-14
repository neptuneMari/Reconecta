import styled, { css } from 'styled-components';
import { dropTarget, hachurado } from './Planner.styles';

export const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 2.2fr) minmax(280px, 1fr);
    align-items: start;
    gap: 24px;

    > section > small {
        display: block;
        margin-top: 12px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Side = styled.div`
    display: grid;
    gap: 24px;
    min-width: 0;
`;

export const WeekDays = styled.div`
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));

    span {
        padding: 0 6px 8px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-transform: uppercase;
    }
`;

export const Grid = styled.div`
    overflow: hidden;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};

    > div {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
    }

    > div:last-child > div {
        border-bottom: 0;
    }

    > div > div:last-child {
        border-right: 0;
    }
`;

interface CellProps {
    $outside: boolean;
    $weekend: boolean;
    $holiday: boolean;
    $today: boolean;
    $selected: boolean;
    $target: boolean;
}

export const DayNumber = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 26px;
    height: 26px;
    padding: 0 6px;
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
`;

export const Cell = styled.div<CellProps>`
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    min-height: 112px;
    padding: 6px;
    border-right: 1px solid ${({ theme }) => theme.colors.border};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme, $weekend }) => ($weekend ? theme.colors.surfaceMuted : theme.colors.surface)};
    opacity: ${({ $outside }) => ($outside ? 0.45 : 1)};
    ${({ $holiday }) => $holiday && hachurado}
    cursor: pointer;
    transition: background 0.12s ease;

    &:hover {
        background: ${({ theme }) => theme.colors.background};
    }

    header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    > small {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
    }

    ${({ theme, $selected }) =>
        $selected &&
        css`
            box-shadow: inset 0 0 0 2px ${theme.colors.ink};
        `}

    ${({ theme, $today }) =>
        $today &&
        css`
            ${DayNumber} {
                background: ${theme.colors.primary};
                color: ${theme.colors.inverse};
            }
        `}

    ${({ $target }) => dropTarget($target)}

    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: -2px;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        min-height: 64px;
        padding: 3px;

        > span {
            height: 6px;
            padding: 0;
            border-left-width: 0;
            border-radius: 3px;
            font-size: 0;
        }
    }
`;

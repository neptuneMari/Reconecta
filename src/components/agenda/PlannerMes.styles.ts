import styled, { css } from 'styled-components';
import { Chip, dropTarget } from './Planner.styles';

export const WeekDays = styled.div`
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.background};

    span {
        padding: 7px 6px;
        border-left: 1px solid ${({ theme }) => theme.colors.border};
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        text-align: center;

        &:first-child {
            border-left: 0;
        }
    }
`;

export const Grid = styled.div`
    > div {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
    }

    > div > div:first-child {
        border-left: 0;
    }
`;

export const Contagens = styled.span`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin-top: 2px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;

    span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
    }
`;

interface CellProps {
    $outside: boolean;
    $today: boolean;
    $selected: boolean;
    $target: boolean;
}

export const DayNumber = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    align-self: flex-start;
    min-width: 24px;
    height: 24px;
    margin: 0 0 2px -4px;
    padding: 0 4px;
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 500;
`;

export const Cell = styled.div<CellProps>`
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    min-height: 108px;
    padding: 8px 10px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    border-left: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme, $selected }) => ($selected ? 'light-dark(#FEF1F1, #2A1517)' : theme.colors.surface)};
    box-shadow: ${({ theme, $selected }) => ($selected ? `inset 0 0 0 2px ${theme.colors.primary}` : 'none')};
    cursor: pointer;
    transition: background 0.12s ease;

    &:hover {
        background: ${({ theme, $selected }) => ($selected ? 'light-dark(#FDE9E9, #331719)' : theme.colors.surfaceMuted)};
    }

    > small {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
    }

    ${({ theme, $outside }) =>
        $outside &&
        css`
            ${DayNumber} {
                color: ${theme.colors.muted};
                opacity: 0.6;
            }

            > span:not(${DayNumber}) {
                opacity: 0.55;
            }
        `}

    ${({ theme, $today }) =>
        $today &&
        css`
            ${DayNumber} {
                background: ${theme.colors.primary};
                color: ${theme.colors.inverse};
                font-weight: 700;
            }
        `}

    ${({ $target }) => dropTarget($target)}

    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: -2px;
    }

    @container calendario (max-width: 620px) {
        padding: 6px;

        > ${Chip} {
            height: 6px;
            padding: 0;
            border-radius: 3px;
            font-size: 0;
        }
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        min-height: 64px;
        padding: 3px;

        > span:not(${DayNumber}):not(${Contagens}) {
            height: 6px;
            padding: 0;
            border-radius: 3px;
            font-size: 0;
        }
    }
`;

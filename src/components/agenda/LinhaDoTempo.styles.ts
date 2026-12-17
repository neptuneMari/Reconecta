import styled, { css } from 'styled-components';
import { dropTarget, hachurado, tons, type Tom } from './Planner.styles';

const GUTTER = '64px';

export const Timeline = styled.div<{ $days: number }>`
    position: relative;
    display: grid;
    grid-template-columns: ${GUTTER} repeat(${({ $days }) => $days}, minmax(0, 1fr));
    border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

export const Gutter = styled.div`
    position: relative;

    span {
        position: absolute;
        right: 8px;
        transform: translateY(-50%);
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    span:first-child {
        transform: none;
    }
`;

export const DayColumn = styled.div<{ $weekend: boolean; $holiday: boolean }>`
    position: relative;
    border-left: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme, $weekend }) => ($weekend ? theme.colors.surfaceMuted : theme.colors.surface)};
    ${({ $holiday }) => $holiday && hachurado}
`;

export const Slot = styled.button<{ $past: boolean; $target: boolean }>`
    position: absolute;
    left: 0;
    right: 0;
    border: 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ $past }) => ($past ? 'light-dark(#fafbfc, #18191d)' : 'transparent')};
    cursor: ${({ $past }) => ($past ? 'default' : 'copy')};

    &:not(:disabled):hover {
        background: ${({ theme }) => theme.colors.background};
    }

    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: -2px;
    }

    ${({ $target }) => dropTarget($target)}
`;

export const Block = styled.button<{ $tone: Tom; $compact?: boolean }>`
    position: absolute;
    z-index: 1;
    display: flex;
    flex-direction: ${({ $compact }) => ($compact ? 'row' : 'column')};
    align-items: ${({ $compact }) => ($compact ? 'center' : 'flex-start')};
    gap: 2px 4px;
    overflow: hidden;
    padding: 4px 8px;
    border: 1px solid ${({ theme, $tone }) => tons(theme)[$tone].strong}40;
    border-left: 3px solid ${({ theme, $tone }) => tons(theme)[$tone].strong};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $tone }) => tons(theme)[$tone].background};
    color: ${({ theme, $tone }) => tons(theme)[$tone].text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    text-align: left;
    cursor: pointer;
    box-shadow: none;

    strong,
    span {
        display: flex;
        align-items: center;
        gap: 4px;
        overflow: hidden;
        max-width: 100%;
        font-weight: 700;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    small {
        font-size: 0.7rem;
        font-weight: 600;
        opacity: 0.85;
        white-space: nowrap;
        flex-shrink: 0;
    }

    ${({ $tone }) =>
        $tone === 'feito' &&
        css`
            opacity: 0.85;
        `}

    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
    }
`;

export const NowLine = styled.div`
    position: absolute;
    z-index: 2;
    left: -5px;
    right: 0;
    height: 2px;
    background: ${({ theme }) => theme.colors.primary};
    pointer-events: none;

    &::after {
        content: attr(data-time);
        position: absolute;
        right: 100%;
        top: -9px;
        padding: 2px 5px;
        border-radius: 5px;
        background: ${({ theme }) => theme.colors.primary};
        color: white;
        font-size: 10px;
    }
    &::before {
        content: '';
        position: absolute;
        top: -4px;
        left: 0;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.primary};
    }
`;

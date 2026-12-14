import styled from 'styled-components';
import { dropTarget } from './Planner.styles';

export const Scroller = styled.div`
    overflow-x: auto;

    > * {
        min-width: 760px;
    }
`;

export const HeadRow = styled.div`
    display: grid;
    grid-template-columns: 54px repeat(7, minmax(0, 1fr));
    gap: 0;
`;

export const Head = styled.button<{ $today: boolean; $muted: boolean }>`
    display: grid;
    justify-items: start;
    gap: 1px;
    margin: 0 3px 8px;
    padding: 8px 10px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $today, $muted }) =>
        $today ? theme.colors.primary : $muted ? theme.colors.surfaceMuted : theme.colors.ink};
    color: ${({ theme, $today, $muted }) => (!$today && $muted ? theme.colors.text : theme.colors.inverse)};
    text-align: left;
    cursor: pointer;

    > span {
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        opacity: 0.8;
    }

    > strong {
        font-size: ${({ theme }) => theme.fontSize.xl};
        line-height: 1.1;
    }

    > small {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        opacity: 0.85;
    }

    > small span {
        color: inherit;
    }
`;

export const AllDay = styled.div<{ $label?: boolean; $target?: boolean }>`
    display: flex;
    flex-direction: column;
    justify-content: ${({ $label }) => ($label ? 'center' : 'flex-start')};
    gap: 3px;
    min-height: 40px;
    padding: 4px;
    border-left: ${({ theme, $label }) => ($label ? '0' : `1px solid ${theme.colors.border}`)};
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    line-height: 1.2;

    > button {
        padding: 0;
        border: 0;
        background: none;
        color: ${({ theme }) => theme.colors.muted};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-align: left;
        cursor: pointer;
    }

    ${({ $target }) => dropTarget(Boolean($target))}
`;

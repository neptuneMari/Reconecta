import styled from 'styled-components';
import { dropTarget } from './Planner.styles';

export const Scroller = styled.div`
    overflow: auto;
    max-height: 70vh;
    overscroll-behavior: contain;

    > * {
        min-width: 960px;
    }
`;

export const HeadRow = styled.div`
    display: grid;
    grid-template-columns: 64px repeat(7, minmax(0, 1fr));
    gap: 0;
`;

export const StickyHeader = styled.div`
    position: sticky;
    top: 0;
    z-index: 4;
    background: ${({ theme }) => theme.colors.surface};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const Head = styled.button<{ $today: boolean; $muted: boolean }>`
    display: grid;
    justify-items: start;
    gap: 1px;
    margin: 4px 3px 8px;
    padding: 8px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $today, $muted }) =>
        $today ? theme.colors.primary : $muted ? theme.colors.surfaceMuted : theme.colors.surface};
    color: ${({ theme, $today }) => ($today ? theme.colors.inverse : theme.colors.text)};
    text-align: left;
    cursor: pointer;
    transition: border-color 150ms ease;
    &:hover {
        border-color: ${({ theme }) => theme.colors.primary};
    }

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

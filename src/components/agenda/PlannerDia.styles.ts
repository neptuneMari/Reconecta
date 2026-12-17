import styled from 'styled-components';

export const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(320px, 380px);
    align-items: stretch;
    gap: 16px;
    > section {
        grid-column: 1;
        grid-row: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        min-height: 0;
    }
    > div {
        grid-column: 2;
        grid-row: 1;
        min-width: 0;
    }
    height: clamp(480px, 70vh, 780px);
    > section > div {
        min-height: 0;
    }

    > section > small {
        display: block;
        margin-top: 10px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        grid-template-columns: minmax(0, 1fr);
        height: auto;
        > section,
        > div {
            grid-column: 1;
            grid-row: auto;
            max-height: 65vh;
        }
    }
`;

export const DateTag = styled.div<{ $today: boolean }>`
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    padding: 20px 24px;
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-top: 3px solid ${({ theme, $today }) => ($today ? theme.colors.primary : theme.colors.border)};
    color: ${({ theme }) => theme.colors.text};
    box-shadow: ${({ theme }) => theme.shadowHover};

    > div:first-child {
        display: grid;
        justify-items: start;
    }

    span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        opacity: 0.85;
    }

    strong {
        font-size: 2rem;
        line-height: 1;
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.md};
        opacity: 0.85;
    }

    em {
        margin-top: 6px;
        padding: 2px 8px;
        border-radius: ${({ theme }) => theme.radius.pill};
        background: rgba(255, 255, 255, 0.16);
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-style: normal;
        font-weight: 700;
    }
`;

export const Numbers = styled.dl`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 0;

    div {
        padding: 10px 12px;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surfaceMuted};
        border: 1px solid ${({ theme }) => theme.colors.border};
        padding: 8px;
    }

    dt {
        font-size: ${({ theme }) => theme.fontSize.xs};
        opacity: 0.85;
    }

    dd {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
        font-weight: 700;
    }
`;

export const Main = styled.div`
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    min-height: 0;
    padding-right: 4px;
    overscroll-behavior: contain;
    > * {
        flex-shrink: 0;
    }
    gap: 12px;
    min-width: 0;
`;

export const TimelineScroll = styled.div`
    flex: 1;
    overflow: auto;
    min-height: 0;
    overscroll-behavior: contain;
`;

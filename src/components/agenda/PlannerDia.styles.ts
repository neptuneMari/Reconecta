import styled from 'styled-components';

export const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
    align-items: start;
    gap: 24px;

    > section > small {
        display: block;
        margin-top: 10px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        grid-template-columns: minmax(0, 1fr);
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
    background: ${({ theme, $today }) => ($today ? theme.colors.primary : theme.colors.ink)};
    color: ${({ theme }) => theme.colors.inverse};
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
        font-size: 3.5rem;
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
    grid-template-columns: repeat(2, minmax(84px, 1fr));
    gap: 8px;
    margin: 0;

    div {
        padding: 10px 12px;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: rgba(255, 255, 255, 0.12);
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
    display: grid;
    gap: 20px;
    min-width: 0;
`;

import styled from 'styled-components';

export const Voltar = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 14px;
    padding: 6px 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;

    &:hover {
        color: ${({ theme }) => theme.colors.primary};
    }
`;

export const Numeros = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));
    gap: 12px;
    margin: 20px 0;
    padding: 0;
    list-style: none;

    li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 14px;
        background: ${({ theme }) => theme.colors.surface};
        box-shadow: ${({ theme }) => theme.shadow};
    }

    li > span:first-child {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 38px;
        height: 38px;
        border-radius: 12px;
        background: ${({ theme }) => theme.colors.primarySoft};
        color: ${({ theme }) => theme.colors.primary};
    }

    li:nth-child(1) > span {
        color: light-dark(#1d4ed8, #93c5fd);
        background: light-dark(#eff6ff, #172554);
    }
    li:nth-child(2) > span {
        color: light-dark(#15803d, #86efac);
        background: light-dark(#dcfce7, #14532d);
    }
    li:nth-child(3) > span {
        color: light-dark(#7c3aed, #c4b5fd);
        background: light-dark(#f3e8ff, #3b2365);
    }
    li:nth-child(4) > span {
        color: light-dark(#b45309, #fcd34d);
        background: light-dark(#fef3c7, #422c12);
    }
    li:nth-child(5) > span {
        color: light-dark(#475569, #cbd5e1);
        background: light-dark(#f1f5f9, #334155);
    }
    small {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        color: ${({ theme }) => theme.colors.muted};
    }

    strong {
        font-size: 1.35rem;
        font-weight: 750;
        font-variant-numeric: tabular-nums;
    }
`;

export const Colunas = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) 400px;
    align-items: start;
    gap: 20px;

    > * {
        min-width: 0;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);

        > :last-child {
            order: -1;
        }
    }
`;

export const Lateral = styled.div`
    > section:first-child {
        padding-top: 0;
        border-top: 0;
    }
`;

export const AbasFicha = styled.nav`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 16px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    button {
        padding: 10px 12px;
        background: none;
        border: 0;
        border-bottom: 2px solid transparent;
        color: ${({ theme }) => theme.colors.muted};
        cursor: pointer;
        font: inherit;
    }
    button[aria-pressed='true'] {
        color: ${({ theme }) => theme.colors.primary};
        border-bottom-color: ${({ theme }) => theme.colors.primary};
        font-weight: 600;
    }
`;

export const GradeFicha = styled.div`
    display: grid;
    gap: 16px;
    align-items: start;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
    > * {
        min-width: 0;
    }
`;

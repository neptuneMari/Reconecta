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
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 16px;
    margin: 20px 0;
    padding: 0;
    list-style: none;

    li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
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
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.primarySoft};
        color: ${({ theme }) => theme.colors.primary};
    }

    small {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        color: ${({ theme }) => theme.colors.muted};
    }

    strong {
        font-size: 1.35rem;
        font-weight: 800;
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

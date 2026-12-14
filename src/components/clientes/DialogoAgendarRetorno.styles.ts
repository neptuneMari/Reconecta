import styled from 'styled-components';

export const Resumo = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.successBg};
    color: ${({ theme }) => theme.colors.success};
    font-size: ${({ theme }) => theme.fontSize.sm};

    > span {
        flex: 1 1 200px;
    }
`;

export const LinkAgenda = styled.a`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border: 1px solid currentColor;
    border-radius: ${({ theme }) => theme.radius.sm};
    color: inherit;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;

    &:hover {
        background: ${({ theme }) => theme.colors.surface};
    }
`;

export const Linha = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Duracao = styled.div`
    display: grid;
    gap: 6px;

    > span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
    }
`;

export const Alerta = styled.p`
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0;
    padding: 10px 12px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.warningBg};
    color: ${({ theme }) => theme.colors.warning};
    font-size: ${({ theme }) => theme.fontSize.sm};

    svg {
        flex-shrink: 0;
        margin-top: 2px;
    }
`;

export const Escolhido = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.background};

    strong,
    span {
        display: block;
    }

    span {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

export const Resultados = styled.ul`
    display: grid;
    gap: 4px;
    margin: 6px 0 0;
    padding: 0;
    list-style: none;

    button {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 8px 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        font: inherit;
        text-align: left;
        cursor: pointer;

        &:hover,
        &:focus-visible {
            border-color: ${({ theme }) => theme.colors.ink};
        }
    }

    span {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

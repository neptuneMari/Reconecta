import styled from 'styled-components';

export const Filtros = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    align-items: end;
    gap: 12px;
    margin: 16px 0;

    label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-weight: 700;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const LinkCliente = styled.button`
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-weight: 600;
    text-align: left;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }
`;

export const Atividade = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: ${({ theme }) => theme.colors.muted};
`;

import styled from 'styled-components';
import { columns } from './ItemListaClientes.styles';

export const Table = styled.div`
    container: contacts / inline-size;
`;

export const Head = styled.div`
    ${columns}
    grid-template-columns: 36px minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1.5fr) 96px 76px;
    padding-top: 10px;
    padding-bottom: 10px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};
    border: 1px solid ${({ theme }) => theme.colors.border};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.muted};

    span:nth-last-child(2) {
        text-align: right;
    }

    label {
        display: flex;
        justify-content: center;
        align-items: center;
    }

    input {
        width: 16px;
        height: 16px;
        accent-color: ${({ theme }) => theme.colors.primary};
        cursor: pointer;
    }

    @container contacts (max-width: 760px) {
        display: none;
    }
`;

export const List = styled.ul`
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
`;

export const Empty = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 48px 16px;
    text-align: center;
    color: ${({ theme }) => theme.colors.muted};

    svg {
        padding: 14px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.background};
        color: ${({ theme }) => theme.colors.muted};
    }

    p {
        margin: 0;
        font-weight: 600;
    }

    small {
        max-width: 360px;
        line-height: 1.5;
    }
`;

export const Paginacao = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 4px 2px;
    margin-top: 4px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};

    nav {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    button {
        min-height: 36px;
        padding: 6px 12px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

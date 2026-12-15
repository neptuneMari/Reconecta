import styled from 'styled-components';
import type { CanalContato } from '../../types/cliente';

const seta = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2315161A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export const Scroll = styled.div`
    container: clientes / inline-size;
    overflow-x: auto;
`;

export const Tabela = styled.table`
    width: 100%;
    border-collapse: collapse;
    font-size: ${({ theme }) => theme.fontSize.sm};

    th,
    td {
        padding: 9px 10px;
        text-align: left;
        white-space: nowrap;
    }

    th:first-child,
    td:first-child {
        padding-left: 20px;
    }

    th:last-child,
    td:last-child {
        padding-right: 16px;
    }

    th {
        padding-top: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
        background: ${({ theme }) => theme.colors.background};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
    }

    th > button {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        cursor: pointer;

        svg {
            opacity: 0.55;
        }

        &[data-sorted] svg,
        &:hover svg {
            opacity: 1;
        }
    }

    td {
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }

    tbody tr {
        transition: background 0.12s ease;
    }

    tbody tr:hover,
    tbody tr[aria-selected='true'] {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }

    tbody tr[aria-selected='true'] td:first-child {
        box-shadow: inset 3px 0 0 ${({ theme }) => theme.colors.primary};
    }

    input[type='checkbox'] {
        width: 16px;
        height: 16px;
        accent-color: ${({ theme }) => theme.colors.primary};
        cursor: pointer;
    }

    [data-align='right'] {
        text-align: right;
    }

    td[data-col='acoes'] > div {
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }

    td[data-col='acoes'] [aria-haspopup='menu'] {
        width: 32px;
        height: 32px;
        border-color: ${({ theme }) => theme.colors.border};
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
    }

    td[data-col='status'] > span {
        display: inline-block;
        max-width: 170px;
        text-overflow: ellipsis;
        vertical-align: middle;

        &::before {
            display: inline-block;
            margin-right: 6px;
            vertical-align: middle;
        }
    }

    @container clientes (max-width: 1000px) {
        [data-col='respostas'] {
            display: none;
        }
    }

    @container clientes (max-width: 980px) {
        [data-col='contato'] {
            display: none;
        }
    }

    @container clientes (max-width: 760px) {
        [data-col='contato'],
        [data-col='channel'],
        [data-col='respostas'],
        [data-col='ultimoContato'] {
            display: none;
        }
    }

    @container clientes (max-width: 460px) {
        [data-col='status'],
        [data-col='acoes'] [aria-label^='Abrir ficha'] {
            display: none;
        }
    }
`;

export const NomeBotao = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 12px;
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    text-align: left;
    cursor: pointer;

    strong {
        font-weight: 600;
    }

    &:hover strong {
        text-decoration: underline;
    }

    &:disabled {
        cursor: default;
    }
`;

export const Canal = styled.span<{ $canal: CanalContato }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;

    svg {
        color: ${({ $canal }) => ($canal === 'WhatsApp' ? '#1B9A4F' : 'inherit')};
        fill: ${({ $canal }) => ($canal === 'WhatsApp' ? 'rgba(27, 154, 79, 0.12)' : 'none')};
    }
`;

export const Icone = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: ${({ theme }) => theme.fontSize.xs};
`;

export const Acao = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;

    &:hover:not(:disabled) {
        border-color: ${({ theme }) => theme.colors.borderStrong};
        background: ${({ theme }) => theme.colors.background};
    }

    &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }
`;

export const Rodape = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 20px;
    padding: 14px 20px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    font-size: ${({ theme }) => theme.fontSize.xs};

    > span {
        margin-right: auto;
    }
`;

export const Paginas = styled.nav`
    display: flex;
    align-items: center;
    gap: 6px;

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 30px;
        height: 30px;
        padding: 0 6px;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-weight: 500;
        cursor: pointer;

        &:first-child,
        &:last-child {
            min-width: 38px;
            border-color: ${({ theme }) => theme.colors.border};
            border-radius: ${({ theme }) => theme.radius.pill};
            background: ${({ theme }) => theme.colors.surface};
        }

        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.colors.background};
        }

        &[aria-current='page'] {
            background: ${({ theme }) => theme.colors.primary};
            color: ${({ theme }) => theme.colors.inverse};
        }

        &:disabled {
            opacity: 0.4;
            cursor: not-allowed;
        }
    }
`;

export const Exibir = styled.label`
    display: inline-flex;
    align-items: center;
    gap: 10px;

    select {
        min-height: 32px;
        padding: 4px 30px 4px 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        appearance: none;
        background: ${({ theme }) => theme.colors.surface} ${seta} no-repeat right 8px center;
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        cursor: pointer;
    }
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

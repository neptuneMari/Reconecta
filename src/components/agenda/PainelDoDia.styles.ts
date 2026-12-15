import styled from 'styled-components';
import { cartao } from './Planner.styles';

export const Painel = styled.section`
    ${cartao}
    padding: 20px 16px 16px;

    > ul {
        margin: 16px 0 0;
        padding: 0;
        border-top: 1px solid ${({ theme }) => theme.colors.border};
        list-style: none;
    }
`;

export const Titulo = styled.h2`
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font-size: 1.125rem;
    font-weight: 700;
`;

export const Data = styled.p`
    margin: 16px 0 10px;
    font-size: 0.95rem;
    font-weight: 500;
`;

export const Contagem = styled.span`
    display: inline-block;
    padding: 3px 10px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: light-dark(#fad9da, #4a1d21);
    color: light-dark(#9e1b20, #f59a9e);
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 500;
`;

export const Item = styled.li`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    > span:first-child {
        flex-shrink: 0;
        margin-top: 6px;
    }

    > div:nth-child(2) {
        display: grid;
        flex: 1;
        gap: 2px;
        min-width: 0;
    }

    time {
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
    }

    > div:nth-child(2) > button {
        overflow: hidden;
        padding: 0;
        border: 0;
        background: none;
        color: ${({ theme }) => theme.colors.text};
        font-family: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 700;
        text-align: left;
        white-space: nowrap;
        text-overflow: ellipsis;
        cursor: pointer;

        &:hover {
            text-decoration: underline;
        }
    }

    small {
        overflow: hidden;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    > div:last-child > button {
        width: 28px;
        height: 28px;
        margin-top: -4px;
    }
`;

export const Mais = styled.li`
    padding-top: 10px;

    button {
        padding: 0;
        border: 0;
        background: none;
        color: ${({ theme }) => theme.colors.muted};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        cursor: pointer;

        &:hover {
            color: ${({ theme }) => theme.colors.text};
            text-decoration: underline;
        }
    }
`;

export const Vazio = styled.div`
    display: grid;
    justify-items: center;
    gap: 10px;
    margin-top: 16px;
    padding: 20px 12px;
    border: 1px dashed ${({ theme }) => theme.colors.border};
    border-radius: 10px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-align: center;

    p {
        margin: 0;
    }

    button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border: 1px solid ${({ theme }) => theme.colors.borderStrong};
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
        cursor: pointer;
    }
`;

export const VerTodos = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 42px;
    margin-top: 28px;
    border: 1px solid ${({ theme }) => theme.colors.primary};
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primaryHover};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.primarySoft};
    }
`;

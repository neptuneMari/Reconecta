import styled from 'styled-components';

export const Aviso = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
    margin-bottom: 16px;
    padding: 12px 16px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-left: 4px solid ${({ theme }) => theme.colors.primary};
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surface};
    font-size: ${({ theme }) => theme.fontSize.sm};

    > svg {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.primary};
    }

    > span {
        flex: 1;
        min-width: 200px;
    }
`;

export const Topo = styled.header`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 16px;

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    p {
        margin: 4px 0 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    > button {
        margin-left: auto;
    }
`;

export const Grupo = styled.fieldset`
    margin: 0 0 14px;
    padding: 14px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 14px;

    legend {
        padding: 0 6px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Opcao = styled.label<{ $escolhido: boolean }>`
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
    padding: 10px;
    border: 1px solid ${({ theme, $escolhido }) => ($escolhido ? theme.colors.primary : theme.colors.border)};
    border-radius: 10px;
    background: ${({ theme, $escolhido }) => ($escolhido ? theme.colors.primarySoft : theme.colors.surface)};
    cursor: pointer;

    input {
        accent-color: ${({ theme }) => theme.colors.primary};
    }

    strong,
    small {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Botoes = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
`;

export const Vazio = styled.p`
    padding: 16px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.successBg};
    color: ${({ theme }) => theme.colors.success};
    font-weight: 600;
`;

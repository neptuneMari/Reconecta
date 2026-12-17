import styled from 'styled-components';
import type { CanalContato } from '../../types/cliente';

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
    border-radius: 8px;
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
        appearance: auto;
        background: ${({ theme }) => theme.colors.surface};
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

export const FavoritoBotao = styled(Acao)`
    && {
        border-color: transparent;
        background: transparent;
        color: light-dark(#64748b, #a1a1aa);
    }
    &:hover {
        color: #d97706;
        background: #f59e0b18;
    }
    &[aria-pressed='true'] {
        color: #d97706;
    }
`;

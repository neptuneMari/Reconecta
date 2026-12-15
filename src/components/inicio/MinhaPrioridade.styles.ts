import styled from 'styled-components';
import type { MotivoPrioridade } from '../../utils/prioridades';

export const CORES_MOTIVO: Record<MotivoPrioridade, { fundo: string; texto: string }> = {
    atrasado: { fundo: 'var(--rc-primary-soft)', texto: 'var(--rc-primary)' },
    hoje: { fundo: 'light-dark(#E3EEFB, #172A45)', texto: 'light-dark(#1F4E8A, #8AB4F8)' },
    interessado: { fundo: 'var(--rc-warning-bg)', texto: 'var(--rc-warning)' },
    semResposta: { fundo: 'var(--rc-surface-muted)', texto: 'var(--rc-muted)' },
    ligar: { fundo: 'light-dark(#EDE7F6, #2A2140)', texto: 'light-dark(#4A2C8A, #C3A8F0)' },
};

export const Destaque = styled.section`
    position: relative;
    overflow: hidden;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 14px;
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};

    &::before {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: 4px;
        background: ${({ theme }) => theme.colors.primary};
    }
`;

export const Topo = styled.header`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 14px;
    padding: 22px 22px 14px;

    > div {
        flex: 1;
        min-width: 180px;
    }

    h2 {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 800;
        letter-spacing: -0.01em;
    }

    p {
        margin: 2px 0 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Icone = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    border-radius: 13px;
    background: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 6px 14px rgba(215, 20, 26, 0.25);
    color: #fff;
`;

export const Lista = styled.ol`
    margin: 0;
    padding: 0 12px;
    list-style: none;
`;

export const Item = styled.li`
    display: grid;
    grid-template-columns: 26px auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    padding: 12px 10px;
    border-radius: 12px;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }

    &:first-child {
        background: ${({ theme }) => theme.colors.primarySoft};
    }

    &:first-child + & {
        border-top-color: transparent;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: 26px minmax(0, 1fr) auto;

        > span:nth-child(2) {
            display: none;
        }
    }
`;

export const Numero = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.text};
    color: ${({ theme }) => theme.colors.surface};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 800;
`;

export const Texto = styled.div`
    min-width: 0;

    > div {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
    }

    button {
        display: block;
        min-width: 0;
        max-width: 100%;
        padding: 0;
        border: 0;
        background: none;
        color: ${({ theme }) => theme.colors.text};
        font-weight: 700;
        text-align: left;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;

        &:hover {
            color: ${({ theme }) => theme.colors.primary};
        }
    }

    small {
        display: block;
        margin-top: 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Motivo = styled.span<{ $motivo: MotivoPrioridade }>`
    padding: 1px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ $motivo }) => CORES_MOTIVO[$motivo].fundo};
    color: ${({ $motivo }) => CORES_MOTIVO[$motivo].texto};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    white-space: nowrap;
`;

export const Acao = styled.button<{ $principal?: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 14px;
    border: 1px solid ${({ theme, $principal }) => ($principal ? 'transparent' : theme.colors.borderStrong)};
    border-radius: 10px;
    background: ${({ theme, $principal }) => ($principal ? theme.colors.primary : theme.colors.surface)};
    color: ${({ theme, $principal }) => ($principal ? '#fff' : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;

    &:hover {
        border-color: ${({ theme, $principal }) => ($principal ? 'transparent' : theme.colors.text)};
        background: ${({ theme, $principal }) => ($principal ? theme.colors.primaryHover : theme.colors.surface)};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 6px 10px;

        span {
            display: none;
        }
    }
`;

export const Rodape = styled.footer`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin-top: 8px;
    padding: 14px 22px 18px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};

    > :last-child {
        margin-left: auto;
    }
`;

export const Link = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }
`;

export const Vazio = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 22px 22px;
    padding: 16px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.successBg};
    color: ${({ theme }) => theme.colors.success};
    font-weight: 600;
`;

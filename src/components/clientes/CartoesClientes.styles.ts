import styled from 'styled-components';
import { cartao } from '../agenda/Planner.styles';

export type TomCartao = 'vermelho' | 'verde' | 'cinza';

export const CORES_CARTAO: Record<TomCartao, { linha: string; fundo: string; icone: string }> = {
    vermelho: { linha: '#E5484D', fundo: 'light-dark(#FDE6E7, #3F1A1D)', icone: '#D7141A' },
    verde: { linha: '#22A55B', fundo: 'light-dark(#DDF3E5, #15301F)', icone: '#1B9A4F' },
    cinza: { linha: '#A3A8B3', fundo: 'light-dark(#FDE6E7, #3F1A1D)', icone: '#D7141A' },
};

export const Cartoes = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 18px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        gap: 10px;
    }
`;

export const Cartao = styled.button<{ $active: boolean }>`
    ${cartao}
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    min-height: 92px;
    overflow: hidden;
    padding: 16px 14px;
    border-color: ${({ theme, $active }) => ($active ? 'light-dark(#F08A8D, #8E3438)' : theme.colors.border)};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition:
        box-shadow 0.15s ease,
        border-color 0.15s ease;

    &:hover {
        box-shadow: ${({ theme }) => theme.shadowHover};
    }

    > span:nth-child(2) {
        position: relative;
        z-index: 1;
        display: grid;
        min-width: 0;
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 500;
    }

    strong {
        font-size: 1.6rem;
        font-weight: 700;
        line-height: 1.25;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        gap: 10px;
        padding: 12px;
    }
`;

export const Icone = styled.span<{ $tone: TomCartao }>`
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: ${({ $tone }) => CORES_CARTAO[$tone].fundo};
    color: ${({ $tone }) => CORES_CARTAO[$tone].icone};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        width: 40px;
        height: 40px;

        svg {
            width: 20px;
            height: 20px;
        }
    }
`;

export const Tendencia = styled.span`
    position: absolute;
    top: 22px;
    right: 14px;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: #1b8a4a;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
`;

export const Linha = styled.svg`
    position: absolute;
    right: 0;
    bottom: 0;
    width: 58%;
    height: 40px;
`;

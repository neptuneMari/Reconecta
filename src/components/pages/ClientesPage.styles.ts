import styled, { css } from 'styled-components';
import { cartao } from '../agenda/Planner.styles';

export const Layout = styled.div<{ $hasDetail: boolean }>`
    display: grid;
    grid-template-columns: ${({ $hasDetail }) => ($hasDetail ? 'minmax(0, 1fr) 420px' : 'minmax(0, 1fr)')};
    align-items: start;
    gap: 24px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);

        & > :first-child {
            display: ${({ $hasDetail }) => ($hasDetail ? 'none' : 'block')};
        }
    }
`;

export const Painel = styled.section<{ $padded: boolean }>`
    ${cartao}
    overflow: hidden;
    padding: ${({ $padded }) => ($padded ? '16px' : '0')};
`;

export const BotaoTopo = styled.button<{ $variant?: 'primary' | 'secondary' }>`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 46px;
    padding: 10px 20px;
    border: 1px solid transparent;
    border-radius: 10px;
    font: inherit;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;

    ${({ theme, $variant = 'primary' }) =>
        $variant === 'primary'
            ? css`
                  background: ${theme.colors.primary};
                  color: ${theme.colors.inverse};
                  box-shadow: 0 2px 6px rgba(215, 20, 26, 0.25);

                  &:hover:not(:disabled) {
                      background: ${theme.colors.primaryHover};
                  }
              `
            : css`
                  border-color: ${theme.colors.borderStrong};
                  background: ${theme.colors.surface};
                  color: ${theme.colors.text};
                  box-shadow: 0 1px 3px rgba(16, 17, 20, 0.06);

                  &:hover:not(:disabled) {
                      border-color: ${theme.colors.text};
                  }
              `}

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`;

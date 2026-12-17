import styled, { css } from 'styled-components';

type ButtonVariant = 'primary' | 'secondary' | 'whatsapp' | 'ghost';
type ButtonSize = 'md' | 'lg';

interface ButtonProps {
    $variant?: ButtonVariant;
    $size?: ButtonSize;
}

const variants = {
    primary: css`
        background: ${({ theme }) => theme.colors.primary};
        color: ${({ theme }) => theme.colors.inverse};
        box-shadow: none;

        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.colors.primaryHover};
        }
    `,
    whatsapp: css`
        background: ${({ theme }) => theme.colors.whatsapp};
        color: ${({ theme }) => theme.colors.inverse};

        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.colors.whatsappHover};
        }
    `,
    secondary: css`
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        border-color: ${({ theme }) => theme.colors.borderStrong};
        box-shadow: 0 1px 3px rgba(16, 17, 20, 0.06);

        &:hover:not(:disabled) {
            border-color: ${({ theme }) => theme.colors.text};
        }
    `,
    ghost: css`
        background: transparent;
        color: ${({ theme }) => theme.colors.muted};

        &:hover:not(:disabled) {
            color: ${({ theme }) => theme.colors.text};
            background: ${({ theme }) => theme.colors.background};
        }
    `,
};

export const Button = styled.button.attrs<ButtonProps>(({ type }) => ({
    type: type ?? 'button',
}))<ButtonProps>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: ${({ $size = 'md' }) => ($size === 'lg' ? '44px' : '38px')};
    padding: ${({ $size = 'md' }) => ($size === 'lg' ? '10px 20px' : '8px 14px')};
    border: 1px solid transparent;
    border-radius: ${({ theme }) => theme.radius.md};
    font-size: ${({ $size = 'md' }) => ($size === 'lg' ? '1.05rem' : '0.95rem')};
    font-weight: 600;
    cursor: pointer;
    transition:
        background 200ms ease-in-out,
        color 200ms ease-in-out,
        border-color 200ms ease-in-out,
        box-shadow 200ms ease-in-out,
        transform 150ms ease;

    &:active:not(:disabled) {
        transform: scale(0.97);
    }
    @media (prefers-reduced-motion: reduce) {
        &:active:not(:disabled) {
            transform: none;
        }
    }

    svg {
        flex-shrink: 0;
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        box-shadow: none;
    }

    ${({ $variant = 'primary' }) => variants[$variant]}
`;

export const ButtonRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-top: 28px;

    & > :last-child {
        margin-left: auto;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        flex-direction: column-reverse;
        align-items: stretch;

        & > :last-child {
            margin-left: 0;
        }
    }
`;

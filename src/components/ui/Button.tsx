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
        box-shadow: 0 6px 16px rgba(215, 20, 26, 0.25);

        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.colors.primaryHover};
        }
    `,
    whatsapp: css`
        background: ${({ theme }) => theme.colors.whatsapp};
        color: ${({ theme }) => theme.colors.inverse};
        box-shadow: 0 6px 16px rgba(18, 140, 74, 0.22);

        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.colors.whatsappHover};
        }
    `,
    secondary: css`
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        border-color: ${({ theme }) => theme.colors.borderStrong};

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
    min-height: ${({ $size = 'md' }) => ($size === 'lg' ? '52px' : '44px')};
    padding: ${({ $size = 'md' }) => ($size === 'lg' ? '12px 28px' : '10px 18px')};
    border: 1.5px solid transparent;
    border-radius: ${({ theme }) => theme.radius.sm};
    font-size: ${({ $size = 'md' }) => ($size === 'lg' ? '1.05rem' : '0.95rem')};
    font-weight: 600;
    cursor: pointer;
    transition:
        background 0.15s ease,
        color 0.15s ease,
        border-color 0.15s ease;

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

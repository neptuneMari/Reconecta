import styled from 'styled-components';

export const Field = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

export const Label = styled.label`
    font-weight: 600;
    font-size: ${({ theme }) => theme.fontSize.md};
`;

export const InputWrapper = styled.div`
    position: relative;
    display: flex;
    align-items: center;
`;

export const IconSlot = styled.span`
    position: absolute;
    left: 14px;
    display: flex;
    color: ${({ theme }) => theme.colors.muted};
    pointer-events: none;
`;

export const Input = styled.input<{ $hasError: boolean; $hasIcon: boolean }>`
    width: 100%;
    min-height: ${({ theme }) => theme.layout.fieldHeight};
    padding: 12px 14px 12px ${({ $hasIcon }) => ($hasIcon ? '44px' : '14px')};
    border: 1px solid ${({ theme, $hasError }) => ($hasError ? theme.colors.danger : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.sm};
    font-size: ${({ theme }) => theme.fontSize.md};
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.surface};
    transition:
        border-color 0.15s ease,
        box-shadow 0.15s ease;

    &::placeholder {
        color: ${({ theme }) => theme.colors.muted};
    }

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.primary};
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }
`;

export const Hint = styled.small<{ $isError?: boolean }>`
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme, $isError }) => ($isError ? theme.colors.danger : theme.colors.muted)};
`;

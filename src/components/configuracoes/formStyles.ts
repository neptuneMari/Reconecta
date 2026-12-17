import styled from 'styled-components';

export const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 18px;
`;

export const FieldGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;

    label {
        font-weight: 600;
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Textarea = styled.textarea<{ $hasError?: boolean }>`
    width: 100%;
    min-height: 110px;
    padding: 10px 12px;
    border: 1px solid ${({ theme, $hasError }) => ($hasError ? theme.colors.danger : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.sm};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    line-height: 1.5;
    resize: vertical;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};

    transition:
        border-color 150ms ease,
        box-shadow 150ms ease;

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.primary};
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }
`;

export const NativeSelect = styled.select`
    width: 100%;
    min-width: 0;
    min-height: ${({ theme }) => theme.layout.fieldHeight};
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    font: inherit;
    color: ${({ theme }) => theme.colors.text};

    transition:
        border-color 150ms ease,
        box-shadow 150ms ease;

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.primary};
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }
`;

export const FormActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
`;

export const Saved = styled.span`
    margin-right: auto;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: color-mix(in srgb, ${({ theme }) => theme.colors.success} 10%, transparent);
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    color: ${({ theme }) => theme.colors.success};
`;

export const ErrorText = styled.small`
    color: ${({ theme }) => theme.colors.danger} !important;
`;

export const Preview = styled.pre`
    margin: 0;
    padding: 14px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: light-dark(#efeae2, #0b141a);
    font-family: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    white-space: pre-wrap;
`;

export const Placeholders = styled.ul`
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    margin: 0;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.background};
    list-style: none;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};

    code {
        font-weight: 600;
        color: ${({ theme }) => theme.colors.text};
    }
`;

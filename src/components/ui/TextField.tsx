import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import styled from 'styled-components';
import { Info } from 'lucide-react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    hint?: string;
    error?: string;
    icon?: ReactNode;
}

const Field = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

const Label = styled.label`
    font-weight: 700;
    font-size: ${({ theme }) => theme.fontSize.md};
`;

const InputWrapper = styled.div`
    position: relative;
    display: flex;
    align-items: center;
`;

const IconSlot = styled.span`
    position: absolute;
    left: 14px;
    display: flex;
    color: ${({ theme }) => theme.colors.muted};
    pointer-events: none;
`;

const Input = styled.input<{ $hasError: boolean; $hasIcon: boolean }>`
    width: 100%;
    min-height: 50px;
    padding: 12px 14px 12px ${({ $hasIcon }) => ($hasIcon ? '44px' : '14px')};
    border: 1.5px solid ${({ theme, $hasError }) => ($hasError ? theme.colors.danger : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.sm};
    font-size: ${({ theme }) => theme.fontSize.md};
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.surface};
    transition:
        border-color 0.15s ease,
        box-shadow 0.15s ease;

    &::placeholder {
        color: #9aa0ab;
    }

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.primary};
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }
`;

const Hint = styled.small<{ $isError?: boolean }>`
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme, $isError }) => ($isError ? theme.colors.danger : theme.colors.muted)};
`;

export const TextField = ({ label, hint, error, icon, ...inputProps }: TextFieldProps) => {
    const id = useId();
    const messageId = `${id}-message`;
    const message = error ?? hint;

    return (
        <Field>
            <Label htmlFor={id}>{label}</Label>
            <InputWrapper>
                {icon && <IconSlot aria-hidden="true">{icon}</IconSlot>}
                <Input
                    id={id}
                    $hasError={Boolean(error)}
                    $hasIcon={Boolean(icon)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={message ? messageId : undefined}
                    {...inputProps}
                />
            </InputWrapper>
            {message && (
                <Hint id={messageId} $isError={Boolean(error)} role={error ? 'alert' : undefined}>
                    {!error && <Info size={14} aria-hidden="true" />}
                    {message}
                </Hint>
            )}
        </Field>
    );
};

import { useId, type SelectHTMLAttributes } from 'react';
import styled from 'styled-components';
import { Field, Label, Hint } from './TextField.styles';

export const SelectControl = styled.select`
    width: 100%;
    min-width: 0;
    min-height: ${({ theme }) => theme.layout.fieldHeight};
    padding: 8px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    &[aria-invalid='true'] {
        border-color: ${({ theme }) => theme.colors.danger};
    }
    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }
`;
export function SelectField({
    label,
    error,
    hint,
    id: suppliedId,
    children,
    ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; hint?: string }) {
    const generatedId = useId();
    const id = suppliedId ?? generatedId;
    const message = error ?? hint;
    return (
        <Field>
            <Label htmlFor={id}>{label}</Label>
            <SelectControl
                {...props}
                id={id}
                aria-invalid={error ? true : props['aria-invalid']}
                aria-describedby={
                    [props['aria-describedby'], message ? `${id}-message` : undefined]
                        .filter(Boolean)
                        .join(' ') || undefined
                }
            >
                {children}
            </SelectControl>
            {message && (
                <Hint id={`${id}-message`} $isError={Boolean(error)} role={error ? 'alert' : undefined}>
                    {message}
                </Hint>
            )}
        </Field>
    );
}

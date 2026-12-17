import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { Field, Label, InputWrapper, IconSlot, Input, Hint } from './TextField.styles';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    hint?: string;
    error?: string;
    icon?: ReactNode;
}

export const TextField = ({ label, hint, error, icon, id: providedId, ...inputProps }: TextFieldProps) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;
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
                    {...inputProps}
                    aria-invalid={error ? true : inputProps['aria-invalid']}
                    aria-describedby={
                        [inputProps['aria-describedby'], message ? messageId : undefined]
                            .filter(Boolean)
                            .join(' ') || undefined
                    }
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

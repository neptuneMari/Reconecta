import { useState, type FormEvent } from 'react';
import { ArrowRight, RotateCcw, User } from 'lucide-react';
import { formatPersonName } from '../../../utils/messages';
import { Button, ButtonRow } from '../../ui/Button';
import { StepCard } from '../../ui/StepCard';
import { TextField } from '../../ui/TextField';

interface NameStepProps {
    initialName: string;
    onSubmit: (name: string) => void;
}

export const NameStep = ({ initialName, onSubmit }: NameStepProps) => {
    const [name, setName] = useState(initialName);
    const [error, setError] = useState<string>();

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formatted = formatPersonName(name);

        if (formatted.length < 2) {
            setError('Digite o nome do cliente.');
            return;
        }

        onSubmit(formatted);
    };

    return (
        <StepCard step={1} title="Qual é o nome do cliente?">
            <form onSubmit={handleSubmit} noValidate>
                <TextField
                    label="Nome completo"
                    placeholder="Digite o nome do cliente…"
                    icon={<User size={18} />}
                    value={name}
                    onChange={({ target }) => {
                        setName(target.value);
                        setError(undefined);
                    }}
                    error={error}
                    hint="O primeiro nome é usado para personalizar a mensagem."
                    autoComplete="off"
                    autoFocus
                />
                <ButtonRow>
                    <Button
                        $variant="secondary"
                        onClick={() => {
                            setName('');
                            setError(undefined);
                        }}
                        disabled={!name}
                    >
                        <RotateCcw size={18} aria-hidden="true" />
                        Limpar
                    </Button>
                    <Button type="submit" $size="lg">
                        Continuar
                        <ArrowRight size={20} aria-hidden="true" />
                    </Button>
                </ButtonRow>
            </form>
        </StepCard>
    );
};

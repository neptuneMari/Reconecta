import { useState, type FormEvent } from 'react';
import { ArrowRight, User } from 'lucide-react';
import { formatPersonName } from '../../../utils/messages';
import { Button, ButtonRow } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { FlowPanel } from './FlowPanel';

interface NameStepProps {
    initialName: string;
    onSubmit: (name: string) => void;
}

const MIN_NAME_LENGTH = 2;

export const NameStep = ({ initialName, onSubmit }: NameStepProps) => {
    const [name, setName] = useState(initialName);
    const [error, setError] = useState<string>();

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formattedName = formatPersonName(name);

        if (formattedName.length < MIN_NAME_LENGTH) {
            setError('Digite o nome do cliente.');
            return;
        }

        onSubmit(formattedName);
    };

    return (
        <FlowPanel title="Qual é o nome do cliente?" autoFocusTitle={false}>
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
                    <Button type="submit" $size="lg">
                        Continuar
                        <ArrowRight size={20} aria-hidden="true" />
                    </Button>
                </ButtonRow>
            </form>
        </FlowPanel>
    );
};

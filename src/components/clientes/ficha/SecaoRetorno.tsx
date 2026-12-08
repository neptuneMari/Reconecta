import { useState } from 'react';
import { Save } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import type { Cliente } from '../../../types/cliente';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { Muted, Row, Section } from '../DetalheCliente.styles';

const toDateInput = (iso?: string): string => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const fromDateInput = (value: string): string | undefined => {
    if (!value) return undefined;
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day).toISOString();
};

interface SecaoRetornoProps {
    cliente: Cliente;
    isOptedOut: boolean;
}

/** Agendamento do próximo contato para quem ainda não respondeu à proposta. */
export const SecaoRetorno = ({ cliente, isOptedOut }: SecaoRetornoProps) => {
    const { edit } = useAcoesClientes();
    const [followUpDate, setFollowUpDate] = useState(toDateInput(cliente.nextFollowUpAt));
    const [today] = useState(() => toDateInput(new Date().toISOString()));

    return (
        <Section aria-labelledby="follow-up-title">
            <h3 id="follow-up-title">Agendar retorno</h3>
            {!isOptedOut && cliente.response === 'Aguardando resposta' ? (
                <>
                    <TextField
                        label="Data do próximo contato"
                        type="date"
                        value={followUpDate}
                        min={today}
                        onChange={({ target }) => setFollowUpDate(target.value)}
                        hint="O app avisará quando chegar a data. O envio continua manual."
                    />
                    <Row>
                        <Button
                            $variant="secondary"
                            disabled={followUpDate === toDateInput(cliente.nextFollowUpAt)}
                            onClick={() => edit(cliente.id, { nextFollowUpAt: fromDateInput(followUpDate) })}
                        >
                            <Save size={16} aria-hidden="true" />
                            {followUpDate ? 'Salvar agendamento' : 'Remover agendamento'}
                        </Button>
                    </Row>
                </>
            ) : (
                <Muted>Disponível para clientes aguardando resposta após o envio de uma proposta.</Muted>
            )}
        </Section>
    );
};

import { useState } from 'react';
import { UserCheck } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import { RESPOSTAS_CLIENTE, type Cliente } from '../../../types/cliente';
import { getLigacoes, getResultadoLigacao } from '../../../utils/ligacoes';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { Chip, Chips, Form, Muted, Row, Section } from '../DetalheCliente.styles';

/** Resposta do cliente, liberada depois de uma proposta ou de uma ligação atendida. */
export const SecaoResposta = ({ cliente }: { cliente: Cliente }) => {
    const { setResponse } = useAcoesClientes();
    const [isForwarding, setIsForwarding] = useState(false);
    const [specialist, setSpecialist] = useState(cliente.specialist ?? '');
    const answeredCall = getLigacoes(cliente).some((event) => getResultadoLigacao(event) === 'Atendeu');
    const canSetResponse = cliente.response !== undefined || answeredCall;

    return (
        <Section aria-labelledby="response-title">
            <h3 id="response-title">Resposta do cliente</h3>
            {canSetResponse ? (
                <Chips role="group" aria-labelledby="response-title">
                    {RESPOSTAS_CLIENTE.map((response) => (
                        <Chip
                            key={response}
                            $active={cliente.response === response}
                            aria-pressed={cliente.response === response}
                            onClick={() => {
                                if (response === 'Encaminhado ao especialista') setIsForwarding(true);
                                else if (cliente.response !== response) setResponse(cliente.id, response);
                            }}
                        >
                            {response}
                        </Chip>
                    ))}
                </Chips>
            ) : (
                <Muted>Disponível depois que uma proposta for enviada ou uma ligação for atendida.</Muted>
            )}

            {isForwarding && (
                <Form
                    onSubmit={(event) => {
                        event.preventDefault();
                        setResponse(cliente.id, 'Encaminhado ao especialista', specialist);
                        setIsForwarding(false);
                    }}
                >
                    <TextField
                        label="Nome do especialista (opcional)"
                        placeholder="Ex.: Carlos"
                        value={specialist}
                        onChange={({ target }) => setSpecialist(target.value)}
                        autoFocus
                    />
                    <Row>
                        <Button $variant="ghost" onClick={() => setIsForwarding(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit">
                            <UserCheck size={16} aria-hidden="true" />
                            Registrar encaminhamento
                        </Button>
                    </Row>
                </Form>
            )}

            {cliente.specialist && !isForwarding && (
                <Muted>
                    Especialista: <strong>{cliente.specialist}</strong>
                </Muted>
            )}
        </Section>
    );
};

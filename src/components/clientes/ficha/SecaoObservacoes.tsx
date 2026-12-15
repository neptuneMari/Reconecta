import { useState } from 'react';
import { Save } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import type { Cliente } from '../../../types/cliente';
import { Button } from '../../ui/Button';
import { Hint, Row, Section, Textarea } from '../DetalheCliente.styles';

export const SecaoObservacoes = ({ cliente }: { cliente: Cliente }) => {
    const { edit } = useAcoesClientes();
    const [notes, setNotes] = useState(cliente.notes ?? '');

    return (
        <Section>
            <h3>
                <label htmlFor="client-notes">Observações internas</label>
            </h3>
            <Hint>Só aparecem aqui, nunca nas mensagens para o cliente.</Hint>
            <Textarea
                id="client-notes"
                value={notes}
                placeholder="Ex.: pediu para ligar em janeiro"
                onChange={({ target }) => setNotes(target.value)}
            />
            <Row>
                <Button
                    $variant="secondary"
                    disabled={notes === (cliente.notes ?? '')}
                    onClick={() => edit(cliente.id, { notes: notes.trim() || undefined })}
                >
                    <Save size={16} aria-hidden="true" />
                    Salvar observação
                </Button>
            </Row>
        </Section>
    );
};

import type { Cliente } from '../../../types/cliente';
import { formatDateTime } from '../../../utils/format';
import { EventIcon } from '../../ui/EventIcon';
import { Section, Timeline } from '../DetalheCliente.styles';

export const HistoricoFicha = ({ cliente }: { cliente: Cliente }) => (
    <Section aria-labelledby="history-title">
        <h3 id="history-title">Histórico de contatos</h3>
        <Timeline>
            {cliente.history.toReversed().map(({ id, type, description, date, message }) => (
                <li key={id}>
                    <EventIcon type={type} size={16} />
                    <div>
                        <strong>{description}</strong>
                        <time dateTime={date}>{formatDateTime(date)}</time>
                        {message && (
                            <details>
                                <summary>Ver mensagem enviada</summary>
                                <pre>{message}</pre>
                            </details>
                        )}
                    </div>
                </li>
            ))}
        </Timeline>
    </Section>
);

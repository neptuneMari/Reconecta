import { useState } from 'react';
import { CalendarClock, CalendarPlus, Trash2 } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import type { Cliente } from '../../../types/cliente';
import {
    agendamentoDoCliente,
    buildLinkGoogleAgenda,
    CANAL_RETORNO_LABEL,
    descreverDistancia,
    descreverHorario,
    formatDia,
    isAtrasado,
} from '../../../utils/agenda';
import { Button } from '../../ui/Button';
import { DialogoAgendarRetorno } from '../DialogoAgendarRetorno';
import { LinkAgenda } from '../DialogoAgendarRetorno.styles';
import { Muted, Row, Section } from '../DetalheCliente.styles';
import { Agendado } from './SecaoRetorno.styles';

interface SecaoRetornoProps {
    cliente: Cliente;
    isOptedOut: boolean;
}

export const SecaoRetorno = ({ cliente, isOptedOut }: SecaoRetornoProps) => {
    const { agendarRetorno, clientes } = useAcoesClientes();
    const [isOpen, setIsOpen] = useState(false);
    const canSchedule =
        !isOptedOut && cliente.status !== 'Lead não qualificado' && cliente.response !== 'Não interessado';
    const agendamento = agendamentoDoCliente(cliente);
    const horario = agendamento && descreverHorario(agendamento);

    return (
        <Section aria-labelledby="follow-up-title">
            <h3 id="follow-up-title">Agendar retorno</h3>
            {!canSchedule ? (
                <Muted>
                    Não dá para agendar: o cliente pediu para sair, recusou ou não é um lead qualificado.
                </Muted>
            ) : agendamento ? (
                <>
                    <Agendado $late={isAtrasado(cliente)}>
                        <CalendarClock size={18} aria-hidden="true" />
                        <div>
                            <strong>
                                Retorno em {formatDia(agendamento.date)}
                                {horario && `, ${horario}`} ({descreverDistancia(agendamento.date)})
                            </strong>
                            {agendamento.channel && (
                                <span>Falar por {CANAL_RETORNO_LABEL[agendamento.channel]}</span>
                            )}
                            {agendamento.note && <span>“{agendamento.note}”</span>}
                        </div>
                    </Agendado>
                    <Row>
                        <LinkAgenda
                            href={buildLinkGoogleAgenda(cliente.name, agendamento)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <CalendarPlus size={16} aria-hidden="true" />
                            Adicionar à minha agenda
                        </LinkAgenda>
                        <Button $variant="ghost" onClick={() => agendarRetorno(cliente.id)}>
                            <Trash2 size={16} aria-hidden="true" />
                            Remover
                        </Button>
                        <Button $variant="secondary" onClick={() => setIsOpen(true)}>
                            Mudar data
                        </Button>
                    </Row>
                </>
            ) : (
                <>
                    <Muted>
                        Sem data marcada.{' '}
                        {cliente.response === 'Aguardando resposta' &&
                            'O retorno segue o prazo padrão dos avisos.'}
                    </Muted>
                    <Row>
                        <Button $variant="secondary" onClick={() => setIsOpen(true)}>
                            <CalendarClock size={16} aria-hidden="true" />
                            Agendar retorno
                        </Button>
                    </Row>
                </>
            )}

            {isOpen && (
                <DialogoAgendarRetorno
                    cliente={cliente}
                    clientes={clientes}
                    onCancel={() => setIsOpen(false)}
                    onConfirm={(id, novo) => {
                        agendarRetorno(id, novo);
                        setIsOpen(false);
                    }}
                />
            )}
        </Section>
    );
};

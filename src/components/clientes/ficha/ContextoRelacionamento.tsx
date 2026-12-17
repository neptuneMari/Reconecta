import { TarefasCliente } from './TarefasCliente';
import { CalendarClock, History, StickyNote, UserRoundCheck } from 'lucide-react';
import styled from 'styled-components';
import type { Cliente } from '../../../types/cliente';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { formatDia } from '../../../utils/agenda';
const Pilha = styled.div`
    display: grid;
    gap: 12px;
`;
const Linha = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 0;
    & + & {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }
    > div {
        flex: 1;
        min-width: 0;
    }
    strong,
    small {
        display: block;
        overflow-wrap: anywhere;
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
        margin-top: 4px;
    }
`;
const Icone = styled.span<{ $tone: string }>`
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    color: ${({ $tone }) => $tone};
    background: color-mix(in srgb, ${({ $tone }) => $tone} 12%, transparent);
`;
export function ContextoRelacionamento({
    cliente,
    onAgenda,
    onHistorico,
    onNotas,
}: {
    cliente: Cliente;
    onAgenda: () => void;
    onHistorico: () => void;
    onNotas: () => void;
}) {
    return (
        <Pilha>
            <Card>
                <h3>Acompanhamento</h3>
                <Linha>
                    <Icone $tone="light-dark(#7C3AED,#C4B5FD)">
                        <UserRoundCheck size={19} />
                    </Icone>
                    <div>
                        <strong>Especialista</strong>
                        <small>{cliente.specialist || 'Ainda não atribuído'}</small>
                        {cliente.responsible && <small>Responsável: {cliente.responsible}</small>}
                    </div>
                </Linha>
                <Linha>
                    <Icone $tone="light-dark(#B45309,#FCD34D)">
                        <CalendarClock size={19} />
                    </Icone>
                    <div>
                        <strong>Próximo retorno</strong>
                        <small>
                            {cliente.nextFollowUpAt
                                ? formatDia(cliente.nextFollowUpAt)
                                : 'Nenhum retorno agendado'}
                            {cliente.nextFollowUpAt && cliente.followUpTime
                                ? ` · ${cliente.followUpTime}`
                                : ''}
                        </small>
                    </div>
                    <Button $variant="ghost" onClick={onAgenda}>
                        Agenda
                    </Button>
                </Linha>
                <Linha>
                    <Icone $tone="light-dark(#1D4ED8,#93C5FD)">
                        <History size={19} />
                    </Icone>
                    <div>
                        <strong>Histórico</strong>
                        <small>{cliente.history.length} registros</small>
                    </div>
                    <Button $variant="ghost" onClick={onHistorico}>
                        Ver
                    </Button>
                </Linha>
                <Linha>
                    <Icone $tone="light-dark(#15803D,#86EFAC)">
                        <StickyNote size={19} />
                    </Icone>
                    <div>
                        <strong>Observações</strong>
                        <small>{cliente.notes ? 'Há observações cadastradas' : 'Nenhuma observação'}</small>
                    </div>
                    <Button $variant="ghost" onClick={onNotas}>
                        Abrir
                    </Button>
                </Linha>
            </Card>
            <TarefasCliente key={cliente.id} id={cliente.id} />
        </Pilha>
    );
}

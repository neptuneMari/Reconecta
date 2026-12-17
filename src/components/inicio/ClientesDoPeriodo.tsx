import { useMemo, useState } from 'react';
import { ListaDetalhesClientes } from './ListaDetalhesClientes';
import styled from 'styled-components';
import { isRespostaDoCliente, type Cliente } from '../../types/cliente';
import { PROPOSAL_EVENTS } from '../../utils/retornos';
import type { DateRange } from '../../utils/relatorios';
const Details = styled.section`
    margin-top: 12px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    padding-top: 12px;
`;
export function ClientesDoPeriodo({
    clientes,
    range,
    index,
    acumulado,
    onOpenCliente,
}: {
    clientes: Cliente[];
    range: DateRange;
    index: number;
    acumulado: boolean;
    onOpenCliente?: (id: string) => void;
}) {
    const [limit, setLimit] = useState(20);
    const start = new Date(range.start);
    const end = new Date(range.start);
    end.setDate(end.getDate() + index);
    end.setHours(23, 59, 59, 999);
    if (!acumulado) start.setDate(start.getDate() + index);
    const from = +start,
        to = +end;
    const matches = useMemo(
        () =>
            clientes.filter((c) =>
                c.history.some((e) => {
                    const time = Date.parse(e.date);
                    return (
                        time >= from &&
                        time <= to &&
                        (e.type === 'cadastro' ||
                            e.type === 'importacao' ||
                            PROPOSAL_EVENTS.includes(e.type) ||
                            isRespostaDoCliente(e))
                    );
                }),
            ),
        [clientes, from, to],
    );
    return (
        <Details>
            <ListaDetalhesClientes
                title={`${matches.length} clientes com eventos no intervalo selecionado`}
                description="Cadastros, propostas ou respostas · clientes únicos"
                clients={matches}
                limit={limit}
                onMore={() => setLimit((n) => n + 20)}
                onOpen={onOpenCliente}
            />
        </Details>
    );
}

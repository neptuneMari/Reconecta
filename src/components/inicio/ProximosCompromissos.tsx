import { useMemo } from 'react';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { Cliente } from '../../types/cliente';
import { CANAL_RETORNO_LABEL } from '../../utils/agenda';
import { getProximosCompromissos } from '../../utils/prioridades';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { SeeAllButton } from './AtividadesRecentes.styles';
import { Item, Lista, Quando, Quem, Vazio } from './ProximosCompromissos.styles';

interface ProximosCompromissosProps {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
    onOpenAgenda: () => void;
}

const detalhe = ({ followUpNote, followUpChannel }: Cliente) =>
    followUpNote ||
    (followUpChannel ? `Retorno por ${CANAL_RETORNO_LABEL[followUpChannel]}` : 'Retorno agendado');

export const ProximosCompromissos = ({
    clientes,
    onOpenCliente,
    onOpenAgenda,
}: ProximosCompromissosProps) => {
    const { notifications } = useConfiguracoes().configuracoes;
    const { itens, total } = useMemo(
        () => getProximosCompromissos(clientes, notifications),
        [clientes, notifications],
    );

    return (
        <Card aria-labelledby="compromissos-title">
            <CardHeader
                titleId="compromissos-title"
                title="Próximos compromissos"
                subtitle={total > itens.length ? `${total} marcados no total` : undefined}
                icon={
                    <IconTile $tone="soft">
                        <CalendarClock size={22} aria-hidden="true" />
                    </IconTile>
                }
                action={
                    <SeeAllButton onClick={onOpenAgenda}>
                        Ver agenda
                        <ArrowRight size={16} aria-hidden="true" />
                    </SeeAllButton>
                }
            />
            {itens.length === 0 ? (
                <Vazio>Nenhum retorno marcado daqui para a frente.</Vazio>
            ) : (
                <Lista>
                    {itens.map(({ cliente, quando, horario }) => (
                        <Item key={cliente.id}>
                            <button
                                type="button"
                                onClick={() => onOpenCliente(cliente.id)}
                                aria-label={`${quando}${horario ? ` às ${horario}` : ''}: ${cliente.name}. Abrir ficha`}
                            >
                                <Quando $hoje={quando === 'Hoje'}>
                                    <small>{quando}</small>
                                    <strong>{horario ?? 'Dia todo'}</strong>
                                </Quando>
                                <Quem>
                                    <strong>{cliente.name}</strong>
                                    <small>{detalhe(cliente)}</small>
                                </Quem>
                            </button>
                        </Item>
                    ))}
                </Lista>
            )}
        </Card>
    );
};

import { useMemo } from 'react';
import { ArrowRight, Clock3 } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { formatRelativeTime } from '../../utils/format';
import { getAtividadesRecentes } from '../../utils/relatorios';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { EventIcon } from '../ui/EventIcon';
import { SeeAllButton, List, Item, Row, Empty } from './AtividadesRecentes.styles';

interface AtividadesRecentesProps {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
    onSeeAll: () => void;
}

export const AtividadesRecentes = ({ clientes, onOpenCliente, onSeeAll }: AtividadesRecentesProps) => {
    const activity = useMemo(() => getAtividadesRecentes(clientes, 5), [clientes]);

    return (
        <Card aria-labelledby="activity-title">
            <CardHeader
                titleId="activity-title"
                title="Atividades recentes"
                icon={
                    <IconTile $tone="soft">
                        <Clock3 size={22} aria-hidden="true" />
                    </IconTile>
                }
                action={
                    activity.length > 0 && (
                        <SeeAllButton onClick={onSeeAll}>
                            Ver todas
                            <ArrowRight size={16} aria-hidden="true" />
                        </SeeAllButton>
                    )
                }
            />
            {activity.length === 0 ? (
                <Empty>Nenhuma atividade ainda.</Empty>
            ) : (
                <List>
                    {activity.map(({ id, clienteId, nomeCliente, type, description, date }) => (
                        <Item key={id}>
                            <Row onClick={() => onOpenCliente(clienteId)}>
                                <EventIcon type={type} />
                                <div>
                                    <strong>{description}</strong>
                                    <span>{nomeCliente}</span>
                                </div>
                                <time dateTime={date}>{formatRelativeTime(date)}</time>
                            </Row>
                        </Item>
                    ))}
                </List>
            )}
        </Card>
    );
};

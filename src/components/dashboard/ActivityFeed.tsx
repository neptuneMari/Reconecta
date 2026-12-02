import { useMemo } from 'react';
import { ArrowRight, Clock3 } from 'lucide-react';
import type { ContactRecord } from '../../types/contact';
import { formatRelativeTime } from '../../utils/format';
import { getRecentActivity } from '../../utils/reports';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { EventIcon } from '../ui/EventIcon';
import { SeeAllButton, List, Item, Row, Empty } from './ActivityFeed.styles';

interface ActivityFeedProps {
    records: ContactRecord[];
    onOpenClient: (id: string) => void;
    onSeeAll: () => void;
}

export const ActivityFeed = ({ records, onOpenClient, onSeeAll }: ActivityFeedProps) => {
    const activity = useMemo(() => getRecentActivity(records, 5), [records]);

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
                <Empty>Nenhuma atividade ainda. Cadastre o primeiro cliente!</Empty>
            ) : (
                <List>
                    {activity.map(({ id, clientId, clientName, type, description, date }) => (
                        <Item key={id}>
                            <Row onClick={() => onOpenClient(clientId)}>
                                <EventIcon type={type} />
                                <div>
                                    <strong>{description}</strong>
                                    <span>{clientName}</span>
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

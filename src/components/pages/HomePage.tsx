import type { ReactNode } from 'react';
import type { ContactRecord } from '../../types/contact';
import { ActivityFeed } from '../dashboard/ActivityFeed';
import { EvolutionChart } from '../dashboard/EvolutionChart';
import { Hero } from '../dashboard/Hero';
import { KpiCards } from '../dashboard/KpiCards';
import { QuickActions, type QuickAction } from '../dashboard/QuickActions';
import { QueueCard } from '../dashboard/QueueCard';
import { Page, Row, Column } from './HomePage.styles';

interface HomePageProps {
    records: ContactRecord[];
    flow: ReactNode;
    onStart: () => void;
    onQuickAction: (action: QuickAction) => void;
    onOpenClient: (id: string) => void;
    onSeeAllActivity: () => void;
    onOpenPending: () => void;
    onOpenFollowUps: () => void;
    onStartQueue: () => void;
    onStartFollowUpQueue: () => void;
}

export const HomePage = ({
    records,
    flow,
    onStart,
    onQuickAction,
    onOpenClient,
    onSeeAllActivity,
    onOpenPending,
    onOpenFollowUps,
    onStartQueue,
    onStartFollowUpQueue,
}: HomePageProps) => (
    <Page>
        <Row>
            <Hero onStart={onStart} />
            <QuickActions onAction={onQuickAction} />
        </Row>

        <KpiCards records={records} />

        <Row>
            <Column>
                {flow}
                <EvolutionChart records={records} />
            </Column>
            <Column>
                <ActivityFeed records={records} onOpenClient={onOpenClient} onSeeAll={onSeeAllActivity} />
                <QueueCard
                    records={records}
                    onOpenPending={onOpenPending}
                    onOpenFollowUps={onOpenFollowUps}
                    onStartQueue={onStartQueue}
                    onStartFollowUpQueue={onStartFollowUpQueue}
                />
            </Column>
        </Row>
    </Page>
);

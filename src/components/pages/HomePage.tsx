import type { ReactNode } from 'react';
import type { ContactRecord } from '../../types/contact';
import { ActivityFeed } from '../dashboard/ActivityFeed';
import { EvolutionChart } from '../dashboard/EvolutionChart';
import { Hero } from '../dashboard/Hero';
import { KpiCards } from '../dashboard/KpiCards';
import { QueueCard } from '../dashboard/QueueCard';
import { Column, Page, Row } from './HomePage.styles';

interface HomePageProps {
    records: ContactRecord[];
    flow: ReactNode;
    onStart: () => void;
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
    onOpenClient,
    onSeeAllActivity,
    onOpenPending,
    onOpenFollowUps,
    onStartQueue,
    onStartFollowUpQueue,
}: HomePageProps) => {
    if (records.length === 0) {
        return (
            <Page>
                <Hero onStart={onStart} />
                {flow}
            </Page>
        );
    }

    return (
        <Page>
            <Row $sideFirstOnMobile>
                <Column>{flow}</Column>
                <Column>
                    <QueueCard
                        records={records}
                        onOpenPending={onOpenPending}
                        onOpenFollowUps={onOpenFollowUps}
                        onStartQueue={onStartQueue}
                        onStartFollowUpQueue={onStartFollowUpQueue}
                    />
                </Column>
            </Row>

            <KpiCards records={records} />

            <Row>
                <Column>
                    <EvolutionChart records={records} />
                </Column>
                <Column>
                    <ActivityFeed records={records} onOpenClient={onOpenClient} onSeeAll={onSeeAllActivity} />
                </Column>
            </Row>
        </Page>
    );
};

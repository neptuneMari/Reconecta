import { useState } from 'react';
import type { ContactRecord } from '../types/contact';
import { getFollowUpQueue, type FollowUpRules } from '../utils/followUps';
import { getPendingQueue } from '../utils/records';
import type { FlowPrefill } from './useContactFlow';

export type QueueKind = 'pending' | 'followUp';

interface QueueState {
    kind: QueueKind;
    currentId: string;
    passedIds: ReadonlySet<string>;
}

interface FinishedQueue {
    kind: QueueKind;
    count: number;
}

export const useContactQueue = (
    records: ContactRecord[],
    rules: FollowUpRules,
    onOpen: (prefill?: FlowPrefill) => void,
) => {
    const [queue, setQueue] = useState<QueueState | null>(null);
    const [finished, setFinished] = useState<FinishedQueue | null>(null);

    const listFor = (kind: QueueKind, passedIds: ReadonlySet<string>) =>
        kind === 'pending'
            ? getPendingQueue(records, passedIds)
            : getFollowUpQueue(records, rules, passedIds);

    const goTo = (kind: QueueKind, passedIds: ReadonlySet<string>) => {
        const [next] = listFor(kind, passedIds);
        setQueue(next ? { kind, currentId: next.id, passedIds } : null);
        setFinished(next ? null : { kind, count: passedIds.size });
        onOpen(next && { name: next.name, phone: next.phone, email: next.email });
    };

    const passed = new Set(queue ? [...queue.passedIds, queue.currentId] : []);
    const remaining = queue ? listFor(queue.kind, passed).length : 0;

    return {
        queue,
        finished,
        remaining,
        current: queue && records.find(({ id }) => id === queue.currentId),
        position: passed.size,
        total: passed.size + remaining,
        start: (kind: QueueKind) => goTo(kind, new Set()),
        advance: () => queue && goTo(queue.kind, passed),
        stop: () => {
            setQueue(null);
            setFinished(null);
        },
        closeFinished: () => setFinished(null),
    };
};

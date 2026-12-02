import type { ContactEventType, ContactRecord } from '../types/contact';
import type { NotificationSettings } from '../types/settings';

export const PROPOSAL_EVENTS: ContactEventType[] = ['whatsapp', 'email'];

const getLastProposalDate = ({ history }: ContactRecord): string | undefined =>
    history.findLast(({ type }) => PROPOSAL_EVENTS.includes(type))?.date;

export const hasReceivedProposal = (record?: ContactRecord): boolean =>
    Boolean(record?.history.some(({ type }) => PROPOSAL_EVENTS.includes(type)));

export const countFollowUps = ({ history }: ContactRecord): number => {
    const lastResponse = history.findLastIndex(({ type }) => type === 'resposta');
    const proposals = history.slice(lastResponse + 1).filter(({ type }) => PROPOSAL_EVENTS.includes(type));
    return lastResponse >= 0 ? proposals.length : Math.max(0, proposals.length - 1);
};

export type FollowUpRules = Pick<NotificationSettings, 'followUpDays' | 'maxFollowUps'>;

export const hasReachedFollowUpLimit = (record: ContactRecord, { maxFollowUps }: FollowUpRules): boolean =>
    record.response === 'Aguardando resposta' && countFollowUps(record) >= maxFollowUps;

export const getFollowUps = (
    records: ContactRecord[],
    rules: FollowUpRules,
    now: Date = new Date(),
): ContactRecord[] => {
    const limit = now.getTime() - rules.followUpDays * 24 * 60 * 60 * 1000;

    return records.filter((record) => {
        if (record.response !== 'Aguardando resposta' || record.status === 'Não deseja contato') return false;
        if (hasReachedFollowUpLimit(record, rules)) return false;
        if (record.nextFollowUpAt) return Date.parse(record.nextFollowUpAt) <= now.getTime();
        const lastProposal = getLastProposalDate(record);
        return !!lastProposal && Date.parse(lastProposal) <= limit;
    });
};

export const getFollowUpQueue = (
    records: ContactRecord[],
    rules: FollowUpRules,
    skippedIds: ReadonlySet<string> = new Set(),
    now: Date = new Date(),
): ContactRecord[] =>
    getFollowUps(records, rules, now)
        .filter(({ id }) => !skippedIds.has(id))
        .toSorted((a, b) =>
            (a.nextFollowUpAt ?? getLastProposalDate(a) ?? '').localeCompare(
                b.nextFollowUpAt ?? getLastProposalDate(b) ?? '',
            ),
        );

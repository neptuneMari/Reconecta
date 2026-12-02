import { DEFAULT_SETTINGS } from '../config';
import type { AppSettings, MessageBlocks, ProposalTemplate } from '../types/settings';
import {
    LEGACY_FOLLOW_UPS,
    LEGACY_MESSAGE_SETS,
    LEGACY_OFFERS,
    LEGACY_PROPOSAL_BODIES,
    LEGACY_PROPOSAL_NAMES,
    LEGACY_PROPOSAL_SUBJECTS,
} from './legacySettings';

const normalizeLineBreaks = (text: string): string => text.replace(/\r\n/g, '\n').trim();

export const getDefaultProposal = (id: string): ProposalTemplate | undefined =>
    DEFAULT_SETTINGS.proposals.find((proposal) => proposal.id === id);

const isOneOf = (text: string, legacy: string[] = []): boolean =>
    legacy.some((item) => normalizeLineBreaks(item) === normalizeLineBreaks(text));

const migrateProposal = (proposal: ProposalTemplate): ProposalTemplate => {
    const current = getDefaultProposal(proposal.id);
    if (!current) return proposal;

    return {
        ...proposal,
        name: isOneOf(proposal.name, LEGACY_PROPOSAL_NAMES[proposal.id]) ? current.name : proposal.name,
        subject: isOneOf(proposal.subject, LEGACY_PROPOSAL_SUBJECTS[proposal.id])
            ? current.subject
            : proposal.subject,
        body: isOneOf(proposal.body, LEGACY_PROPOSAL_BODIES[proposal.id]) ? current.body : proposal.body,
    };
};

const isSameList = (a: string[] = [], b: string[]): boolean =>
    a.length === b.length &&
    a.every((item, index) => normalizeLineBreaks(item) === normalizeLineBreaks(b[index]));

const isLegacyOffers = (offers?: string[]): boolean =>
    LEGACY_OFFERS.some((legacy) => isSameList(offers, legacy));

const isPreviousMessages = (messages: Partial<MessageBlocks> | undefined): boolean => {
    if (!messages) return false;
    const keys = Object.keys(DEFAULT_SETTINGS.messages) as (keyof MessageBlocks)[];
    return LEGACY_MESSAGE_SETS.some((legacy) =>
        keys.every(
            (key) =>
                isSameList(messages[key], legacy[key]) ||
                (key === 'offers' && isLegacyOffers(messages.offers)),
        ),
    );
};

export const migrateSettings = (saved: Partial<AppSettings> | null | undefined): AppSettings => {
    if (!saved || typeof saved !== 'object') return DEFAULT_SETTINGS;

    const proposals = saved.proposals?.length ? saved.proposals : DEFAULT_SETTINGS.proposals;

    return {
        ...DEFAULT_SETTINGS,
        ...saved,
        company: {
            ...DEFAULT_SETTINGS.company,
            ...saved.company,
            senderName: saved.company?.senderName?.trim() || DEFAULT_SETTINGS.company.senderName,
        },
        followUpMessages: LEGACY_FOLLOW_UPS.some((legacy) => isSameList(saved.followUpMessages, legacy))
            ? DEFAULT_SETTINGS.followUpMessages
            : (saved.followUpMessages ?? DEFAULT_SETTINGS.followUpMessages),
        messages: isPreviousMessages(saved.messages)
            ? DEFAULT_SETTINGS.messages
            : {
                  ...DEFAULT_SETTINGS.messages,
                  ...saved.messages,
                  ...(isLegacyOffers(saved.messages?.offers) && { offers: DEFAULT_SETTINGS.messages.offers }),
              },
        notifications: { ...DEFAULT_SETTINGS.notifications, ...saved.notifications },
        proposals: proposals.map(migrateProposal),
    };
};

import {
    CLIENT_RESPONSES,
    CONTACT_STATUSES,
    type ClientResponse,
    type ContactChannel,
    type ContactRecord,
} from '../types/contact';

export type ClientsFilter = 'Todos' | ContactRecord['status'] | ClientResponse;
export type SortOption = 'recent' | 'name';
export type ChannelFilter = ContactChannel | 'Todos';
export type ResponseFilter = ClientResponse | 'Todas';

export const STATUS_FILTERS: ClientsFilter[] = ['Todos', ...CONTACT_STATUSES];

const RESPONSE_FILTERS = new Set<ClientsFilter>(CLIENT_RESPONSES);

export const isResponseFilter = (filter: ClientsFilter): filter is ClientResponse =>
    RESPONSE_FILTERS.has(filter);

export const matchesFilter = (record: ContactRecord, filter: ClientsFilter): boolean =>
    filter === 'Todos' || (isResponseFilter(filter) ? record.response : record.status) === filter;

export const countByStatusFilter = (records: ContactRecord[]): Record<string, number> =>
    Object.fromEntries(
        STATUS_FILTERS.map((filter) => [
            filter,
            records.filter((record) => matchesFilter(record, filter)).length,
        ]),
    );

interface ListOptions {
    statusFilter: ClientsFilter;
    responseFilter: ResponseFilter;
    channel: ChannelFilter;
    sort: SortOption;
}

const SORTERS: Record<SortOption, (a: ContactRecord, b: ContactRecord) => number> = {
    name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
    recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
};

export const filterAndSortClients = (
    records: ContactRecord[],
    { statusFilter, responseFilter, channel, sort }: ListOptions,
): ContactRecord[] =>
    records
        .filter(
            (record) =>
                matchesFilter(record, statusFilter) &&
                (responseFilter === 'Todas' || record.response === responseFilter) &&
                (channel === 'Todos' || record.channel === channel),
        )
        .toSorted(SORTERS[sort]);

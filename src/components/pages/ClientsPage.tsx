import { useDeferredValue, useMemo, useState } from 'react';
import { FileDown, UserPlus, Users } from 'lucide-react';
import type { ClientEdit } from '../../hooks/useContactRecords';
import type { ClientResponse, ContactRecord } from '../../types/contact';
import {
    countByStatusFilter,
    filterAndSortClients,
    isResponseFilter,
    type ChannelFilter,
    type ClientsFilter,
    type ResponseFilter,
    type SortOption,
} from '../../utils/clientFilters';
import { pluralize } from '../../utils/format';
import { FORWARDED, hasEmail } from '../../utils/records';
import { filterRecords } from '../../utils/search';
import { BulkActions } from '../clients/BulkActions';
import { ClientDetail } from '../clients/ClientDetail';
import { ClientsFilters } from '../clients/ClientsFilters';
import { ClientsSummary } from '../clients/ClientsSummary';
import { ContactList } from '../clients/ContactList';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Layout, SearchInfo } from './ClientsPage.styles';

interface ClientsPageProps {
    records: ContactRecord[];
    query: string;
    filter: ClientsFilter;
    selectedId?: string;
    onFilterChange: (filter: ClientsFilter) => void;
    onClearQuery: () => void;
    onSelect: (id?: string) => void;
    onNewClient: () => void;
    onExportForwarded: () => void;
    onExportSelected: (records: ContactRecord[]) => void;
    onSetResponseMany: (ids: string[], response: ClientResponse) => void;
    onOptOutMany: (ids: string[]) => void;
    onContact: (client: ContactRecord) => void;
    onEdit: (id: string, changes: ClientEdit) => void;
    onSetResponse: (id: string, response: ClientResponse, specialist?: string) => void;
    onOptOut: (id: string) => void;
    onDelete: (id: string) => void;
}

export const ClientsPage = ({
    records,
    query,
    filter,
    selectedId,
    onFilterChange,
    onClearQuery,
    onSelect,
    onNewClient,
    onExportForwarded,
    onExportSelected,
    onSetResponseMany,
    onOptOutMany,
    ...detailActions
}: ClientsPageProps) => {
    const deferredQuery = useDeferredValue(query);
    const [sort, setSort] = useState<SortOption>('recent');
    const [channel, setChannel] = useState<ChannelFilter>('Todos');
    const [statusFilter, setStatusFilter] = useState<ClientsFilter>(
        isResponseFilter(filter) ? 'Todos' : filter,
    );
    const [responseFilter, setResponseFilter] = useState<ResponseFilter>(
        isResponseFilter(filter) ? filter : 'Todas',
    );
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const counts = useMemo(() => countByStatusFilter(records), [records]);

    const visible = useMemo(
        () =>
            filterRecords(
                filterAndSortClients(records, { statusFilter, responseFilter, channel, sort }),
                deferredQuery,
            ),
        [records, statusFilter, responseFilter, deferredQuery, sort, channel],
    );

    const selected = records.find(({ id }) => id === selectedId);
    const selectedRecords = records.filter(({ id }) => selectedIds.has(id));

    return (
        <Layout $hasDetail={Boolean(selected)}>
            <Card aria-labelledby="clients-title">
                <CardHeader
                    titleId="clients-title"
                    title="Lista de clientes"
                    subtitle={`${pluralize(visible.length, 'cliente')} encontrados`}
                    icon={
                        <IconTile $tone="dark">
                            <Users size={22} aria-hidden="true" />
                        </IconTile>
                    }
                    action={
                        responseFilter === FORWARDED || statusFilter === FORWARDED ? (
                            <Button onClick={onExportForwarded} disabled={visible.length === 0}>
                                <FileDown size={18} aria-hidden="true" />
                                Exportar para o especialista
                            </Button>
                        ) : (
                            <Button onClick={onNewClient}>
                                <UserPlus size={18} aria-hidden="true" />
                                Novo cliente
                            </Button>
                        )
                    }
                />

                <ClientsFilters
                    statusFilter={statusFilter}
                    counts={counts}
                    sort={sort}
                    channel={channel}
                    responseFilter={responseFilter}
                    onStatusChange={(next) => {
                        setStatusFilter(next);
                        onFilterChange(next);
                    }}
                    onSortChange={setSort}
                    onChannelChange={setChannel}
                    onResponseChange={(next) => {
                        setResponseFilter(next);
                        onFilterChange(next === 'Todas' ? statusFilter : next);
                    }}
                />

                <ClientsSummary records={records} />

                {query.trim() && (
                    <SearchInfo role="status">
                        {pluralize(visible.length, 'cliente')} para “{query}”
                        <Button $variant="ghost" onClick={onClearQuery}>
                            Limpar busca
                        </Button>
                    </SearchInfo>
                )}

                {selectedRecords.length > 0 && (
                    <BulkActions
                        selected={selectedRecords}
                        onExport={onExportSelected}
                        onSetResponse={onSetResponseMany}
                        onOptOut={onOptOutMany}
                        onClear={() => setSelectedIds(new Set())}
                    />
                )}

                <ContactList
                    key={`${filter}|${query}`}
                    records={visible}
                    selectedId={selectedId}
                    selectedIds={selectedIds}
                    onSelect={onSelect}
                    onToggle={(id) =>
                        setSelectedIds((current) => {
                            const next = new Set(current);
                            if (next.has(id)) next.delete(id);
                            else next.add(id);
                            return next;
                        })
                    }
                    onToggleAll={(ids, checked) =>
                        setSelectedIds((current) => {
                            const next = new Set(current);
                            ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
                            return next;
                        })
                    }
                    onContact={detailActions.onContact}
                    emptyMessage={
                        records.length === 0
                            ? 'Nenhum cliente cadastrado ainda.'
                            : 'Nenhum cliente encontrado.'
                    }
                    emptyHint={
                        records.length === 0
                            ? 'Cadastre um cliente ou importe uma lista para começar.'
                            : 'Revise os filtros ou tente buscar por outro nome, telefone ou e-mail.'
                    }
                />
            </Card>

            {selected && (
                <ClientDetail
                    key={`${selected.id}-${selected.updatedAt}`}
                    client={selected}
                    isPhoneTaken={(phone, exceptId) =>
                        records.some((record) => record.phone === phone && record.id !== exceptId)
                    }
                    isEmailTaken={(email, exceptId) =>
                        records.some((record) => hasEmail(record, email) && record.id !== exceptId)
                    }
                    onClose={() => onSelect(undefined)}
                    {...detailActions}
                    onDelete={(id) => {
                        detailActions.onDelete(id);
                        onSelect(undefined);
                    }}
                />
            )}
        </Layout>
    );
};

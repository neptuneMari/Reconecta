import { useDeferredValue, useMemo, useState } from 'react';
import { Ban, FileDown, Send, UserPlus, Users, X } from 'lucide-react';
import type { ClientEdit } from '../../hooks/useContactRecords';
import {
    CLIENT_RESPONSES,
    CONTACT_STATUSES,
    type ContactChannel,
    type ClientResponse,
    type ContactRecord,
} from '../../types/contact';
import { pluralize } from '../../utils/format';
import { FORWARDED, hasEmail } from '../../utils/records';
import { filterRecords } from '../../utils/search';
import { ClientDetail } from '../clients/ClientDetail';
import { ContactList } from '../clients/ContactList';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Notice } from '../ui/Notice';
import {
    Layout,
    Filters,
    SelectFilters,
    FilterGroup,
    Chip,
    SearchInfo,
    Summary,
    SummaryItem,
    SortSelect,
    BulkBar,
    SelectControl,
} from './ClientsPage.styles';

const RESPONSE_FILTER_LIST = CLIENT_RESPONSES;

export type ClientsFilter = 'Todos' | ContactRecord['status'] | (typeof RESPONSE_FILTER_LIST)[number];

const FILTER_GROUPS: { label: string; items: ClientsFilter[] }[] = [
    { label: 'Status', items: ['Todos', ...CONTACT_STATUSES] },
];

const FILTERS = FILTER_GROUPS.flatMap(({ items }) => items);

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

const RESPONSE_FILTERS = new Set<ClientsFilter>(RESPONSE_FILTER_LIST);
type SortOption = 'recent' | 'name';

const matchesFilter = (record: ContactRecord, filter: ClientsFilter): boolean =>
    filter === 'Todos' || (RESPONSE_FILTERS.has(filter) ? record.response : record.status) === filter;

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
    const [channel, setChannel] = useState<ContactChannel | 'Todos'>('Todos');
    const [statusFilter, setStatusFilter] = useState<ClientsFilter>(
        RESPONSE_FILTERS.has(filter) ? 'Todos' : filter,
    );
    const [responseFilter, setResponseFilter] = useState<ClientResponse | 'Todas'>(
        RESPONSE_FILTERS.has(filter) ? (filter as ClientResponse) : 'Todas',
    );
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [bulkResponse, setBulkResponse] = useState<ClientResponse>('Não interessado');
    const [confirmBulkOptOut, setConfirmBulkOptOut] = useState(false);
    const counts = useMemo(
        () =>
            Object.fromEntries(
                FILTERS.map((item) => [item, records.filter((r) => matchesFilter(r, item)).length]),
            ),
        [records],
    );

    const visible = useMemo(
        () =>
            filterRecords(
                records
                    .filter(
                        (record) =>
                            matchesFilter(record, statusFilter) &&
                            (responseFilter === 'Todas' || record.response === responseFilter) &&
                            (channel === 'Todos' || record.channel === channel),
                    )
                    .slice()
                    .sort((a, b) =>
                        sort === 'name'
                            ? a.name.localeCompare(b.name, 'pt-BR')
                            : b.updatedAt.localeCompare(a.updatedAt),
                    ),
                deferredQuery,
            ),
        [records, statusFilter, responseFilter, deferredQuery, sort, channel],
    );

    const selected = records.find(({ id }) => id === selectedId);
    const selectedRecords = records.filter(({ id }) => selectedIds.has(id));
    const selectedWithoutProposal = selectedRecords.some(({ response }) => response === undefined);
    const selectedNotBlocked = selectedRecords.filter(({ status }) => status !== 'Não deseja contato');
    const summary = useMemo(
        () => ({
            pending: records.filter(({ status }) => status === 'Pendente').length,
            waiting: records.filter(({ response }) => response === 'Aguardando resposta').length,
            interested: records.filter(({ response }) => response === 'Interessado').length,
            notInterested: records.filter(({ response }) => response === 'Não interessado').length,
        }),
        [records],
    );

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

                <Filters>
                    {FILTER_GROUPS.map(({ label, items }) => (
                        <FilterGroup
                            key={label}
                            role="group"
                            aria-label={`Filtrar por ${label.toLowerCase()}`}
                        >
                            <span>{label}</span>
                            {items.map((item) => (
                                <Chip
                                    key={item}
                                    $active={statusFilter === item}
                                    aria-pressed={statusFilter === item}
                                    onClick={() => {
                                        setStatusFilter(item);
                                        onFilterChange(item);
                                    }}
                                >
                                    {item} <small>{counts[item]}</small>
                                </Chip>
                            ))}
                        </FilterGroup>
                    ))}
                    <SelectFilters>
                        <FilterGroup role="group" aria-label="Ordenar lista">
                            <span>Ordenar</span>
                            <SortSelect
                                aria-label="Ordenar clientes"
                                value={sort}
                                onChange={({ target }) => setSort(target.value as SortOption)}
                            >
                                <option value="recent">Atualização recente</option>
                                <option value="name">Nome A-Z</option>
                            </SortSelect>
                        </FilterGroup>
                        <FilterGroup role="group" aria-label="Filtrar por canal">
                            <span>Canal</span>
                            <SortSelect
                                aria-label="Filtrar por canal"
                                value={channel}
                                onChange={({ target }) =>
                                    setChannel(target.value as ContactChannel | 'Todos')
                                }
                            >
                                <option value="Todos">Todos os canais</option>
                                <option value="WhatsApp">WhatsApp</option>
                                <option value="E-mail">E-mail</option>
                                <option value="Nenhum">Sem canal</option>
                            </SortSelect>
                        </FilterGroup>
                        <FilterGroup role="group" aria-label="Filtrar por resposta">
                            <span>Resposta</span>
                            <SortSelect
                                aria-label="Filtrar por resposta do cliente"
                                value={responseFilter}
                                onChange={({ target }) => {
                                    const next = target.value as ClientResponse | 'Todas';
                                    setResponseFilter(next);
                                    onFilterChange(next === 'Todas' ? statusFilter : next);
                                }}
                            >
                                <option value="Todas">Todas as respostas</option>
                                {CLIENT_RESPONSES.map((response) => (
                                    <option key={response} value={response}>
                                        {response}
                                    </option>
                                ))}
                            </SortSelect>
                        </FilterGroup>
                    </SelectFilters>
                </Filters>

                <Summary aria-label="Resumo da lista">
                    <SummaryItem>
                        <strong>{summary.pending}</strong>
                        <span>Pendentes</span>
                    </SummaryItem>
                    <SummaryItem>
                        <strong>{summary.waiting}</strong>
                        <span>Aguardando resposta</span>
                    </SummaryItem>
                    <SummaryItem>
                        <strong>{summary.interested}</strong>
                        <span>Interessados</span>
                    </SummaryItem>
                    <SummaryItem>
                        <strong>{summary.notInterested}</strong>
                        <span>Não interessados</span>
                    </SummaryItem>
                </Summary>

                {query.trim() && (
                    <SearchInfo role="status">
                        {pluralize(visible.length, 'cliente')} para “{query}”
                        <Button $variant="ghost" onClick={onClearQuery}>
                            Limpar busca
                        </Button>
                    </SearchInfo>
                )}

                {selectedRecords.length > 0 && (
                    <>
                        <BulkBar aria-label="Ações em lote">
                            <strong>{pluralize(selectedRecords.length, 'cliente selecionado')}</strong>
                            <Button $variant="secondary" onClick={() => onExportSelected(selectedRecords)}>
                                <FileDown size={16} aria-hidden="true" />
                                Exportar
                            </Button>
                            <SelectControl
                                aria-label="Resposta para os clientes selecionados"
                                value={bulkResponse}
                                disabled={selectedWithoutProposal}
                                onChange={({ target }) => setBulkResponse(target.value as ClientResponse)}
                            >
                                {CLIENT_RESPONSES.map((response) => (
                                    <option key={response} value={response}>
                                        {response}
                                    </option>
                                ))}
                            </SelectControl>
                            {selectedWithoutProposal && (
                                <small>Registre resposta só para clientes que já receberam proposta.</small>
                            )}
                            <Button
                                $variant="secondary"
                                disabled={selectedWithoutProposal}
                                onClick={() => {
                                    onSetResponseMany(
                                        selectedRecords.map(({ id }) => id),
                                        bulkResponse,
                                    );
                                    setSelectedIds(new Set());
                                }}
                            >
                                <Send size={16} aria-hidden="true" />
                                Aplicar resposta
                            </Button>
                            <Button
                                $variant="ghost"
                                disabled={selectedNotBlocked.length === 0}
                                onClick={() => setConfirmBulkOptOut(true)}
                            >
                                <Ban size={16} aria-hidden="true" />
                                Bloquear
                            </Button>
                            <Button
                                $variant="ghost"
                                aria-label="Limpar seleção"
                                onClick={() => setSelectedIds(new Set())}
                            >
                                <X size={16} aria-hidden="true" />
                            </Button>
                        </BulkBar>
                        {confirmBulkOptOut && (
                            <Notice $tone="danger" role="alert">
                                <p>
                                    Bloquear novos contatos com{' '}
                                    {pluralize(selectedNotBlocked.length, 'cliente')}? Essa ação não envia
                                    mensagens e impedirá novos contatos com os clientes selecionados.
                                </p>
                                <Button
                                    onClick={() => {
                                        onOptOutMany(selectedNotBlocked.map(({ id }) => id));
                                        setSelectedIds(new Set());
                                        setConfirmBulkOptOut(false);
                                    }}
                                >
                                    Confirmar bloqueio
                                </Button>
                                <Button $variant="ghost" onClick={() => setConfirmBulkOptOut(false)}>
                                    Cancelar
                                </Button>
                            </Notice>
                        )}
                    </>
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

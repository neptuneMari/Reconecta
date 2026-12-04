import { useDeferredValue, useMemo, useState } from 'react';
import { FileDown, KanbanSquare, List, UserPlus, Users } from 'lucide-react';
import type { EdicaoCliente } from '../../hooks/useClientes';
import type { RespostaCliente, Cliente } from '../../types/cliente';
import {
    countByStatusFilter,
    filterAndSortClientes,
    isResponseFilter,
    type FiltroCanal,
    type FiltroClientes,
    type FiltroResposta,
    type SortOption,
} from '../../utils/filtrosClientes';
import { pluralize } from '../../utils/format';
import { ENCAMINHADO, hasEmail } from '../../utils/clientes';
import { filterClientes } from '../../utils/busca';
import { AcoesEmMassa } from '../clientes/AcoesEmMassa';
import { DetalheCliente } from '../clientes/DetalheCliente';
import { QuadroClientes } from '../clientes/QuadroClientes';
import { Group, Option } from '../graficos/ModeToggle.styles';
import { FiltrosClientes } from '../clientes/FiltrosClientes';
import { ResumoClientes } from '../clientes/ResumoClientes';
import { ListaClientes } from '../clientes/ListaClientes';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Layout, SearchInfo } from './ClientesPage.styles';

interface ClientesPageProps {
    clientes: Cliente[];
    query: string;
    filter: FiltroClientes;
    selectedId?: string;
    onFilterChange: (filter: FiltroClientes) => void;
    onClearQuery: () => void;
    onSelect: (id?: string) => void;
    onNovoCliente: () => void;
    onExportForwarded: () => void;
    onExportSelected: (clientes: Cliente[]) => void;
    onSetResponseMany: (ids: string[], response: RespostaCliente) => void;
    onOptOutMany: (ids: string[]) => void;
    onContact: (cliente: Cliente) => void;
    onEdit: (id: string, changes: EdicaoCliente) => void;
    onSetResponse: (id: string, response: RespostaCliente, specialist?: string) => void;
    onOptOut: (id: string) => void;
    onDelete: (id: string) => void;
}

export const ClientesPage = ({
    clientes,
    query,
    filter,
    selectedId,
    onFilterChange,
    onClearQuery,
    onSelect,
    onNovoCliente,
    onExportForwarded,
    onExportSelected,
    onSetResponseMany,
    onOptOutMany,
    ...detailActions
}: ClientesPageProps) => {
    const deferredQuery = useDeferredValue(query);
    const [sort, setSort] = useState<SortOption>('recent');
    const [channel, setChannel] = useState<FiltroCanal>('Todos');
    const [statusFilter, setStatusFilter] = useState<FiltroClientes>(
        isResponseFilter(filter) ? 'Todos' : filter,
    );
    const [responseFilter, setResponseFilter] = useState<FiltroResposta>(
        isResponseFilter(filter) ? filter : 'Todas',
    );
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [view, setView] = useState<'lista' | 'quadro'>('lista');
    const counts = useMemo(() => countByStatusFilter(clientes), [clientes]);

    const visible = useMemo(
        () =>
            filterClientes(
                filterAndSortClientes(clientes, { statusFilter, responseFilter, channel, sort }),
                deferredQuery,
            ),
        [clientes, statusFilter, responseFilter, deferredQuery, sort, channel],
    );

    const selected = clientes.find(({ id }) => id === selectedId);
    const clientesSelecionados = clientes.filter(({ id }) => selectedIds.has(id));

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
                        responseFilter === ENCAMINHADO || statusFilter === ENCAMINHADO ? (
                            <Button onClick={onExportForwarded} disabled={visible.length === 0}>
                                <FileDown size={18} aria-hidden="true" />
                                Exportar para o especialista
                            </Button>
                        ) : (
                            <Button onClick={onNovoCliente}>
                                <UserPlus size={18} aria-hidden="true" />
                                Novo cliente
                            </Button>
                        )
                    }
                />

                <FiltrosClientes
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

                <ResumoClientes clientes={clientes} />

                <Group
                    role="group"
                    aria-label="Forma de exibir os clientes"
                    style={{ alignSelf: 'flex-start', margin: '4px 0 14px' }}
                >
                    <Option
                        $active={view === 'lista'}
                        aria-pressed={view === 'lista'}
                        onClick={() => setView('lista')}
                    >
                        <List size={16} aria-hidden="true" /> Lista
                    </Option>
                    <Option
                        $active={view === 'quadro'}
                        aria-pressed={view === 'quadro'}
                        onClick={() => setView('quadro')}
                    >
                        <KanbanSquare size={16} aria-hidden="true" /> Quadro
                    </Option>
                </Group>

                {query.trim() && (
                    <SearchInfo role="status">
                        {pluralize(visible.length, 'cliente')} para “{query}”
                        <Button $variant="ghost" onClick={onClearQuery}>
                            Limpar busca
                        </Button>
                    </SearchInfo>
                )}

                {view === 'lista' && clientesSelecionados.length > 0 && (
                    <AcoesEmMassa
                        selected={clientesSelecionados}
                        onExport={onExportSelected}
                        onSetResponse={onSetResponseMany}
                        onOptOut={onOptOutMany}
                        onClear={() => setSelectedIds(new Set())}
                    />
                )}

                {view === 'quadro' ? (
                    <QuadroClientes
                        clientes={visible}
                        onSelect={onSelect}
                        onSetResponse={(id, response) => detailActions.onSetResponse(id, response)}
                    />
                ) : (
                    <ListaClientes
                        key={`${filter}|${query}`}
                        clientes={visible}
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
                            clientes.length === 0
                                ? 'Nenhum cliente cadastrado ainda.'
                                : 'Nenhum cliente encontrado.'
                        }
                        emptyHint={
                            clientes.length === 0
                                ? 'Cadastre um cliente ou importe uma lista para começar.'
                                : 'Revise os filtros ou tente buscar por outro nome, telefone ou e-mail.'
                        }
                    />
                )}
            </Card>

            {selected && (
                <DetalheCliente
                    key={`${selected.id}-${selected.updatedAt}`}
                    cliente={selected}
                    isPhoneTaken={(phone, exceptId) =>
                        clientes.some((cliente) => cliente.phone === phone && cliente.id !== exceptId)
                    }
                    isEmailTaken={(email, exceptId) =>
                        clientes.some((cliente) => hasEmail(cliente, email) && cliente.id !== exceptId)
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

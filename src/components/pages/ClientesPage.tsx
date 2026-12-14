import { useDeferredValue, useMemo, useState } from 'react';
import { FileDown, FilterX, KanbanSquare, List, UserPlus, Users } from 'lucide-react';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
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
import { EsqueletoLinhas } from '../ui/Esqueleto';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Layout, SearchInfo } from './ClientesPage.styles';

interface ClientesPageProps {
    clientes: Cliente[];
    isLoaded?: boolean;
    query: string;
    filter: FiltroClientes;
    selectedId?: string;
    onFilterChange: (filter: FiltroClientes) => void;
    onClearQuery: () => void;
    onSelect: (id?: string) => void;
    onNovoCliente: () => void;
    onExportForwarded: () => void;
    onExportSelected: (clientes: Cliente[]) => void;
}

export const ClientesPage = ({
    clientes,
    isLoaded = true,
    query,
    filter,
    selectedId,
    onFilterChange,
    onClearQuery,
    onSelect,
    onNovoCliente,
    onExportForwarded,
    onExportSelected,
}: ClientesPageProps) => {
    const acoes = useAcoesClientes();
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

    const hasFilters =
        statusFilter !== 'Todos' ||
        responseFilter !== 'Todas' ||
        channel !== 'Todos' ||
        Boolean(query.trim());
    const clearFilters = () => {
        setStatusFilter('Todos');
        setResponseFilter('Todas');
        setChannel('Todos');
        onFilterChange('Todos');
        onClearQuery();
    };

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
                        (responseFilter === ENCAMINHADO || statusFilter === ENCAMINHADO) && (
                            <Button
                                $variant="secondary"
                                onClick={onExportForwarded}
                                disabled={visible.length === 0}
                            >
                                <FileDown size={18} aria-hidden="true" />
                                Exportar para o especialista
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

                <ResumoClientes
                    clientes={clientes}
                    statusFilter={statusFilter}
                    responseFilter={responseFilter}
                    onSelect={(atalho) => {
                        const status = atalho?.kind === 'status' ? atalho.filter : 'Todos';
                        const resposta = atalho?.kind === 'resposta' ? atalho.filter : 'Todas';
                        setStatusFilter(status);
                        setResponseFilter(resposta);
                        onFilterChange(resposta === 'Todas' ? status : resposta);
                    }}
                />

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
                        onSetResponse={acoes.setResponseMany}
                        onOptOut={acoes.optOutMany}
                        onClear={() => setSelectedIds(new Set())}
                    />
                )}

                {!isLoaded ? (
                    <EsqueletoLinhas />
                ) : view === 'quadro' ? (
                    <QuadroClientes
                        clientes={visible}
                        onSelect={onSelect}
                        onSetResponse={(id, response) => acoes.setResponse(id, response)}
                        onSchedule={acoes.agendarRetorno}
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
                        onContact={(cliente) =>
                            // Lead não qualificado: abre a ficha, que pede confirmação antes do novo contato.
                            cliente.status === 'Lead não qualificado'
                                ? onSelect(cliente.id)
                                : acoes.contact(cliente)
                        }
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
                        emptyAction={
                            clientes.length === 0 ? (
                                <Button onClick={onNovoCliente}>
                                    <UserPlus size={18} aria-hidden="true" />
                                    Cadastrar cliente
                                </Button>
                            ) : (
                                hasFilters && (
                                    <Button $variant="secondary" onClick={clearFilters}>
                                        <FilterX size={18} aria-hidden="true" />
                                        Limpar filtros
                                    </Button>
                                )
                            )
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
                />
            )}
        </Layout>
    );
};

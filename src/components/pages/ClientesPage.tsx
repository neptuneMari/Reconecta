import { PreferenciasClientes } from '../clientes/PreferenciasClientes';
import { useFavoritosClientes } from '../../hooks/useFavoritosClientes';
import { Modal } from '../ui/Modal';
import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Download, FilterX, Plus, UserPlus } from 'lucide-react';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import {
    filterAndSortClientes,
    type FiltroCanal,
    type FiltroClientes,
    type SortOption,
} from '../../utils/filtrosClientes';
import { combinaRapido, noPeriodo, type FiltroRapido, type Periodo } from '../../utils/indicadoresClientes';
import { AVANCADOS_VAZIO, combinaAvancados, contarAvancados } from '../../utils/filtrosAvancados';
import { todasAsTags } from '../../utils/tags';
import { ENCAMINHADO, hasEmail } from '../../utils/clientes';
import { filterClientes } from '../../utils/busca';
import { AcoesEmMassa } from '../clientes/AcoesEmMassa';
import { CartoesClientes, type AtalhoCartao } from '../clientes/CartoesClientes';
import { Duplicados } from '../clientes/Duplicados';
import { FichaCompleta } from '../clientes/FichaCompleta';
import { FiltrosClientes, type VisaoClientes } from '../clientes/FiltrosClientes';
import { ListaClientes } from '../clientes/ListaClientes';
import { QuadroClientes } from '../clientes/QuadroClientes';
import { PageHeader } from '../layout/PageHeader';
import { PAGINAS } from '../layout/navegacao';
import { Button } from '../ui/Button';
import { EsqueletoLinhas } from '../ui/Esqueleto';
import { BotaoTopo, Layout, Painel, ResumoLista } from './ClientesPage.styles';

type Possui = 'whatsapp' | 'email';

const POSSUI: Record<Possui, (cliente: Cliente) => boolean> = {
    whatsapp: ({ hasWhatsApp }) => hasWhatsApp,
    email: ({ email }) => Boolean(email),
};

interface ClientesPageProps {
    clientes: Cliente[];
    isLoaded?: boolean;
    query: string;
    filter: FiltroClientes;
    selectedId?: string;
    onFilterChange: (filter: FiltroClientes) => void;
    onClearQuery: () => void;
    onQueryChange?: (query: string) => void;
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
    onQueryChange,
    onSelect,
    onNovoCliente,
    onExportForwarded,
    onExportSelected,
}: ClientesPageProps) => {
    const acoes = useAcoesClientes();
    const [favoritos, setFavoritos] = useFavoritosClientes();
    const favoritosSet = useMemo(() => new Set(favoritos), [favoritos]);
    const totalFavoritos = useMemo(
        () => clientes.filter((c) => favoritosSet.has(c.id)).length,
        [clientes, favoritosSet],
    );
    const [somenteFavoritos, setSomenteFavoritos] = useState(false);
    const deferredQuery = useDeferredValue(query);
    const [sort, setSort] = useState<SortOption>('recent');
    const [channel, setChannel] = useState<FiltroCanal>('Todos');
    const [status, setStatus] = useState<FiltroClientes>(filter);
    const [rapido, setRapido] = useState<FiltroRapido>('todos');
    const [periodo, setPeriodo] = useState<Periodo>('todos');
    const [possui, setPossui] = useState<Possui>();
    const [avancados, setAvancados] = useState(AVANCADOS_VAZIO);
    const tags = useMemo(() => todasAsTags(clientes).map(({ tag }) => tag), [clientes]);
    const [view, setView] = useState<VisaoClientes>('lista');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [editarId, setEditarId] = useState<string>();
    const [now] = useState(() => new Date());
    const limparEdicao = useCallback(() => setEditarId(undefined), []);

    const counts = useMemo(
        () => ({
            todos: clientes.length,
            ativos: clientes.filter((cliente) => combinaRapido(cliente, 'ativos')).length,
            inativos: clientes.filter((cliente) => combinaRapido(cliente, 'inativos')).length,
        }),
        [clientes],
    );

    const visible = useMemo(
        () =>
            filterClientes(
                filterAndSortClientes(clientes, {
                    statusFilter: status,
                    responseFilter: 'Todas',
                    channel,
                    sort,
                }),
                deferredQuery,
            ).filter(
                (cliente) =>
                    (!somenteFavoritos || favoritosSet.has(cliente.id)) &&
                    combinaRapido(cliente, rapido) &&
                    noPeriodo(cliente, periodo, now) &&
                    (!possui || POSSUI[possui](cliente)) &&
                    combinaAvancados(cliente, avancados, now),
            ),
        [
            clientes,
            status,
            channel,
            sort,
            deferredQuery,
            rapido,
            periodo,
            possui,
            avancados,
            now,
            somenteFavoritos,
            favoritosSet,
        ],
    );

    const hasFilters =
        somenteFavoritos ||
        status !== 'Todos' ||
        channel !== 'Todos' ||
        rapido !== 'todos' ||
        periodo !== 'todos' ||
        Boolean(possui) ||
        contarAvancados(avancados) > 0 ||
        Boolean(query.trim());

    const changeStatus = (next: FiltroClientes) => {
        setStatus(next);
        onFilterChange(next);
    };
    const clearFilters = () => {
        setSomenteFavoritos(false);
        changeStatus('Todos');
        setChannel('Todos');
        setRapido('todos');
        setPeriodo('todos');
        setPossui(undefined);
        setAvancados(AVANCADOS_VAZIO);
        onClearQuery();
    };

    const atalhoAtivo: AtalhoCartao | undefined = possui ?? (rapido === 'ativos' ? 'ativos' : undefined);
    const escolherCartao = (atalho: AtalhoCartao) => {
        if (atalho === 'todos' || atalho === atalhoAtivo) {
            setPossui(undefined);
            setRapido('todos');
        } else if (atalho === 'ativos') {
            setPossui(undefined);
            setRapido('ativos');
        } else {
            setPossui(atalho);
        }
    };

    const exportar = () => (status === ENCAMINHADO ? onExportForwarded() : onExportSelected(visible));

    const selected = clientes.find(({ id }) => id === selectedId);
    const clientesSelecionados = clientes.filter(({ id }) => selectedIds.has(id));

    return (
        <>
            {selected && (
                <Modal
                    drawer
                    title="Perfil do cliente"
                    onClose={() => {
                        setEditarId(undefined);
                        onSelect(undefined);
                    }}
                >
                    <FichaCompleta
                        key={selected.id}
                        inDrawer
                        cliente={selected}
                        initialEditing={editarId === selected.id}
                        onEditingStarted={limparEdicao}
                        isPhoneTaken={(phone, exceptId) =>
                            clientes.some((cliente) => cliente.phone === phone && cliente.id !== exceptId)
                        }
                        isEmailTaken={(email, exceptId) =>
                            clientes.some((cliente) => hasEmail(cliente, email) && cliente.id !== exceptId)
                        }
                        onBack={() => {
                            setEditarId(undefined);
                            onSelect(undefined);
                        }}
                    />
                </Modal>
            )}

            <div>
                <PageHeader
                    {...PAGINAS.clientes}
                    actions={
                        <>
                            <BotaoTopo
                                type="button"
                                $variant="secondary"
                                onClick={exportar}
                                disabled={visible.length === 0}
                                title={
                                    status === ENCAMINHADO
                                        ? 'Planilha no formato do especialista'
                                        : 'Baixar os clientes da lista em Excel'
                                }
                            >
                                <Download size={20} aria-hidden="true" />
                                Exportar
                            </BotaoTopo>
                            <BotaoTopo type="button" onClick={onNovoCliente}>
                                <Plus size={20} aria-hidden="true" />
                                Novo cliente
                            </BotaoTopo>
                        </>
                    }
                />

                <CartoesClientes clientes={clientes} ativo={atalhoAtivo} onSelect={escolherCartao} />

                <FiltrosClientes
                    rapido={rapido}
                    counts={counts}
                    channel={channel}
                    status={status}
                    periodo={periodo}
                    busca={query}
                    sort={sort}
                    view={view}
                    avancados={avancados}
                    tags={tags}
                    onAvancadosChange={setAvancados}
                    onRapidoChange={(next) => {
                        setRapido(next);
                        setPossui(undefined);
                    }}
                    onChannelChange={setChannel}
                    onStatusChange={changeStatus}
                    onPeriodoChange={setPeriodo}
                    onBuscaChange={(next) => (onQueryChange ? onQueryChange(next) : !next && onClearQuery())}
                    onSortChange={setSort}
                    onViewChange={setView}
                    onClear={clearFilters}
                />

                <PreferenciasClientes
                    atual={{
                        status,
                        channel,
                        sort,
                        rapido,
                        periodo,
                        possui,
                        avancados,
                        favoritos: somenteFavoritos,
                    }}
                    total={totalFavoritos}
                    onFavoritos={() => setSomenteFavoritos((v) => !v)}
                    onAplicar={(f) => {
                        changeStatus(f.status);
                        setChannel(f.channel);
                        setSort(f.sort);
                        setRapido(f.rapido);
                        setPeriodo(f.periodo);
                        setPossui(f.possui);
                        setAvancados(f.avancados);
                        setSomenteFavoritos(f.favoritos);
                        onClearQuery();
                    }}
                />
                {isLoaded && <Duplicados clientes={clientes} />}

                <Layout $hasDetail={false}>
                    <Painel aria-label="Lista de clientes" $padded={view === 'quadro'}>
                        <ResumoLista>
                            <strong>{view === 'lista' ? 'Lista de clientes' : 'Quadro de clientes'}</strong>
                            <small role="status">
                                {visible.length} de {clientes.length} clientes
                                {clientesSelecionados.length > 0
                                    ? ` · ${clientesSelecionados.length} selecionados`
                                    : ''}
                            </small>
                        </ResumoLista>
                        {view === 'lista' && clientesSelecionados.length > 0 && (
                            <div style={{ padding: '14px 16px 0' }}>
                                <AcoesEmMassa
                                    selected={clientesSelecionados}
                                    onExport={onExportSelected}
                                    onSetResponse={acoes.setResponseMany}
                                    onOptOut={acoes.optOutMany}
                                    onClear={() => setSelectedIds(new Set())}
                                />
                            </div>
                        )}

                        {!isLoaded ? (
                            <div style={{ padding: 16 }}>
                                <EsqueletoLinhas />
                            </div>
                        ) : view === 'quadro' ? (
                            <QuadroClientes
                                clientes={visible}
                                onSelect={onSelect}
                                onSetResponse={acoes.setResponse}
                                onSchedule={acoes.agendarRetorno}
                            />
                        ) : (
                            <ListaClientes
                                key={[
                                    status,
                                    channel,
                                    rapido,
                                    periodo,
                                    possui,
                                    query,
                                    JSON.stringify(avancados),
                                ].join('|')}
                                clientes={visible}
                                favoritos={favoritos}
                                onFavorito={(id) =>
                                    setFavoritos((old) =>
                                        old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
                                    )
                                }
                                selectedId={selectedId}
                                selectedIds={selectedIds}
                                onSelect={onSelect}
                                onRename={(id, name) => acoes.edit(id, { name })}
                                onEdit={(id) => {
                                    setEditarId(id);
                                    onSelect(id);
                                }}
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
                    </Painel>
                </Layout>
            </div>
        </>
    );
};

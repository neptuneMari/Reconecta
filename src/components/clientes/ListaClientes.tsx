import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
    CalendarDays,
    ChevronsLeft,
    ChevronsRight,
    Mail,
    MessageCircle,
    MessageSquare,
    PhoneOff,
    SearchX,
    Star,
} from 'lucide-react';
import { useTable, type PaginationState, type SortingState } from '@tanstack/react-table';
import { TableView } from '../ui/TableView';
import { useStoredState } from '../../hooks/useStoredState';
import { storageKey } from '../../services/storageNames';
import type { CanalContato, Cliente } from '../../types/cliente';
import {
    contarRespostas,
    formatarUltimoContato,
    isInativo,
    ultimoContato,
} from '../../utils/indicadoresClientes';
import { formatOptionalPhone } from '../../utils/telefone';
import { Tooltip } from '../ui/Tooltip';
import { EmptyState } from '../ui/EmptyState';
import { Avatar } from '../ui/Avatar';
import { SeloResposta, StatusBadge } from '../ui/Badge';
import { criarColunas, recursosTabela, type ColunaTabela } from '../ui/tabela';
import { EdicaoNomeCliente } from './EdicaoNomeCliente';
import { MenuLinha } from './MenuLinha';
import { FavoritoBotao, Canal, Exibir, Icone, NomeBotao, Paginas, Rodape } from './ListaClientes.styles';

const TAMANHOS_PAGINA = [8, 15, 25, 50] as const;
export const PAGE_SIZE = 8;

const lerTamanho = (saved: string | null): number => {
    const value = Number(saved);
    return (TAMANHOS_PAGINA as readonly number[]).includes(value) ? value : PAGE_SIZE;
};

const CANAL_ICONE: Record<CanalContato, typeof Mail> = {
    WhatsApp: MessageCircle,
    'E-mail': Mail,
    Nenhum: PhoneOff,
};

const Situacao = ({ cliente }: { cliente: Cliente }) =>
    !isInativo(cliente) && cliente.response ? (
        <SeloResposta $response={cliente.response} title={cliente.response}>
            {cliente.response}
        </SeloResposta>
    ) : (
        <StatusBadge $status={cliente.status}>{cliente.status}</StatusBadge>
    );

const situacaoTexto = (cliente: Cliente) =>
    !isInativo(cliente) && cliente.response ? cliente.response : cliente.status;

const janelaDePaginas = (atual: number, total: number): number[] => {
    const inicio = Math.max(0, Math.min(atual - 2, total - 5));
    return Array.from({ length: Math.min(5, total) }, (_, index) => inicio + index);
};

interface ListaClientesProps {
    clientes: Cliente[];
    favoritos?: string[];
    onFavorito?: (id: string) => void;
    emptyMessage: string;
    emptyHint?: string;
    emptyAction?: ReactNode;
    selectedId?: string;
    selectedIds?: ReadonlySet<string>;
    onSelect?: (id: string) => void;
    onEdit?: (id: string) => void;
    onRename?: (id: string, name: string) => Promise<boolean>;
    onToggle?: (id: string) => void;
    onToggleAll?: (ids: string[], checked: boolean) => void;
    onContact?: (cliente: Cliente) => void;
}

const coluna = criarColunas<Cliente>();

export const ListaClientes = ({
    clientes,
    favoritos = [],
    onFavorito,
    emptyMessage,
    emptyHint,
    emptyAction,
    selectedId,
    selectedIds = new Set(),
    onSelect,
    onEdit,
    onRename,
    onToggle,
    onToggleAll,
    onContact,
}: ListaClientesProps) => {
    const favoritosSet = useMemo(() => new Set(favoritos), [favoritos]);
    const [now] = useState(() => new Date());
    const [pageSize, setPageSize] = useStoredState(storageKey('clientes-por-pagina'), lerTamanho);
    const [compacta, setCompacta] = useStoredState(
        storageKey('clientes-densidade'),
        (saved) => saved === 'true',
    );
    const [sorting, setSorting] = useState<SortingState>([]);
    const [pageIndex, setPageIndex] = useState(0);
    const tableRef = useRef<HTMLDivElement>(null);

    const pages = Math.max(1, Math.ceil(clientes.length / pageSize));
    const current = Math.min(pageIndex, pages - 1);
    const pagination: PaginationState = { pageIndex: current, pageSize };

    const columns = useMemo<ColunaTabela<Cliente>[]>(
        () => [
            coluna.display({ id: 'selecao', header: 'Seleção', meta: { width: '52px' } }),
            coluna.accessor('name', { header: 'Cliente', sortFn: 'text' }),
            coluna.accessor((cliente) => cliente.phone ?? cliente.email ?? '', {
                id: 'contato',
                header: 'Contato',
                enableSorting: false,
            }),
            coluna.accessor('channel', { header: 'Canal', enableSorting: false }),
            coluna.accessor(situacaoTexto, { id: 'status', header: 'Status', sortFn: 'text' }),
            coluna.accessor(contarRespostas, { id: 'respostas', header: 'Respostas', enableSorting: false }),
            coluna.accessor((cliente) => ultimoContato(cliente) ?? '', {
                id: 'ultimoContato',
                header: 'Último Contato',
                sortFn: 'text',
                sortDescFirst: true,
            }),
            coluna.display({ id: 'acoes', header: 'Ações', meta: { align: 'right', width: '64px' } }),
        ],
        [],
    );

    const table = useTable({
        features: recursosTabela,
        columns,
        data: clientes,
        getRowId: ({ id }) => id,
        state: { sorting, pagination },
        onSortingChange: setSorting,
        onPaginationChange: (updater) =>
            setPageIndex((typeof updater === 'function' ? updater(pagination) : updater).pageIndex),
        autoResetPageIndex: false,
    });

    if (clientes.length === 0)
        return (
            <EmptyState
                icon={<SearchX size={24} />}
                title={emptyMessage}
                hint={emptyHint}
                action={emptyAction}
            />
        );

    const shown = table.getRowModel().rows.map(({ original }) => original);
    const start = current * pageSize;
    const allShownSelected = shown.length > 0 && shown.every(({ id }) => selectedIds.has(id));
    const goTo = (next: number) => {
        table.setPageIndex(next);
        tableRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
    };

    const celula = (id: string, cliente: Cliente): ReactNode => {
        switch (id) {
            case 'selecao':
                return (
                    <input
                        type="checkbox"
                        aria-label={`Selecionar ${cliente.name}`}
                        checked={selectedIds.has(cliente.id)}
                        disabled={!onToggle}
                        onChange={() => onToggle?.(cliente.id)}
                    />
                );
            case 'name':
                return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {onFavorito && (
                            <Tooltip
                                label={
                                    favoritosSet.has(cliente.id)
                                        ? 'Remover dos favoritos'
                                        : 'Adicionar aos favoritos'
                                }
                            >
                                <FavoritoBotao
                                    type="button"
                                    aria-label={`Favorito: ${cliente.name}`}
                                    aria-pressed={favoritosSet.has(cliente.id)}
                                    onClick={() => onFavorito(cliente.id)}
                                >
                                    <Star
                                        size={16}
                                        color={favoritosSet.has(cliente.id) ? '#D97706' : undefined}
                                        fill={favoritosSet.has(cliente.id) ? '#F59E0B' : 'none'}
                                    />
                                </FavoritoBotao>
                            </Tooltip>
                        )}
                        <NomeBotao
                            type="button"
                            onClick={() => onSelect?.(cliente.id)}
                            disabled={!onSelect}
                            aria-label={`Abrir ficha de ${cliente.name}`}
                        >
                            <Avatar name={cliente.name} size={34} />
                            {!onRename && <strong>{cliente.name}</strong>}
                        </NomeBotao>
                        {onRename && (
                            <EdicaoNomeCliente
                                nome={cliente.name}
                                onSave={(nome) => onRename(cliente.id, nome)}
                            />
                        )}
                    </div>
                );
            case 'contato':
                return formatOptionalPhone(cliente.phone, cliente.email ?? '—');
            case 'channel': {
                const Icon = CANAL_ICONE[cliente.channel];
                return (
                    <Canal $canal={cliente.channel}>
                        <Icon size={18} aria-hidden="true" />
                        {cliente.channel === 'Nenhum' ? 'Sem canal' : cliente.channel}
                    </Canal>
                );
            }
            case 'status':
                return <Situacao cliente={cliente} />;
            case 'respostas': {
                const total = contarRespostas(cliente);
                return (
                    <Icone>
                        <MessageSquare size={15} aria-hidden="true" />
                        {total} {total === 1 ? 'resposta' : 'respostas'}
                    </Icone>
                );
            }
            case 'ultimoContato': {
                const data = ultimoContato(cliente);
                return (
                    <Icone>
                        <CalendarDays size={15} aria-hidden="true" />
                        {data ? (
                            <time dateTime={data}>{formatarUltimoContato(data, now)}</time>
                        ) : (
                            'Sem contato'
                        )}
                    </Icone>
                );
            }
            case 'acoes':
                return (
                    <div>
                        <MenuLinha
                            cliente={cliente}
                            onContact={onContact}
                            onOpenFicha={onSelect}
                            onEdit={onEdit}
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div ref={tableRef}>
            <TableView
                table={table}
                total={clientes.length}
                itemLabel="clientes"
                className="clientes-table"
                density={compacta ? 'compacta' : 'confortavel'}
                freezeLastColumn
                rowProps={(cliente) => ({
                    'aria-selected': cliente.id === selectedId,
                    'data-checked': selectedIds.has(cliente.id),
                })}
                renderCell={celula}
                renderHeader={(id) =>
                    id === 'selecao' ? (
                        <input
                            type="checkbox"
                            aria-label="Selecionar clientes visíveis"
                            checked={allShownSelected}
                            ref={(element) => {
                                if (element)
                                    element.indeterminate =
                                        !allShownSelected && shown.some(({ id }) => selectedIds.has(id));
                            }}
                            disabled={!onToggleAll}
                            onChange={({ target }) =>
                                onToggleAll?.(
                                    shown.map((cliente) => cliente.id),
                                    target.checked,
                                )
                            }
                        />
                    ) : undefined
                }
            />

            <Rodape>
                <span role="status">
                    Mostrando {(start + 1).toLocaleString('pt-BR')} a{' '}
                    {(start + shown.length).toLocaleString('pt-BR')} de{' '}
                    {clientes.length.toLocaleString('pt-BR')} {clientes.length === 1 ? 'cliente' : 'clientes'}
                </span>
                <Paginas aria-label="Páginas da lista">
                    <button
                        type="button"
                        onClick={() => goTo(current - 1)}
                        disabled={current === 0}
                        aria-label="Página anterior"
                    >
                        <ChevronsLeft size={16} aria-hidden="true" />
                    </button>
                    {janelaDePaginas(current, pages).map((page) => (
                        <button
                            key={page}
                            type="button"
                            aria-current={page === current ? 'page' : undefined}
                            aria-label={`Página ${page + 1}`}
                            onClick={() => goTo(page)}
                        >
                            {page + 1}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => goTo(current + 1)}
                        disabled={current === pages - 1}
                        aria-label="Próxima página"
                    >
                        <ChevronsRight size={16} aria-hidden="true" />
                    </button>
                </Paginas>
                <Exibir>
                    Densidade:
                    <select
                        aria-label="Densidade da tabela"
                        value={compacta ? 'compacta' : 'confortavel'}
                        onChange={(e) => setCompacta(e.target.value === 'compacta')}
                    >
                        <option value="confortavel">Confortável</option>
                        <option value="compacta">Compacta</option>
                    </select>
                </Exibir>
                <Exibir>
                    Exibir:
                    <select
                        aria-label="Clientes por página"
                        value={pageSize}
                        onChange={({ target }) => {
                            setPageSize(Number(target.value));
                            setPageIndex(0);
                        }}
                    >
                        {TAMANHOS_PAGINA.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </Exibir>
            </Rodape>
        </div>
    );
};

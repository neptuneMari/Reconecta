import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
    ArrowDown,
    ArrowUp,
    CalendarDays,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    Eye,
    Mail,
    MessageCircle,
    MessageSquare,
    Pencil,
    PhoneOff,
    SearchX,
} from 'lucide-react';
import { useTable, type PaginationState, type SortingState } from '@tanstack/react-table';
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
import { Avatar } from '../ui/Avatar';
import { SeloResposta, StatusBadge } from '../ui/Badge';
import { criarColunas, recursosTabela, type ColunaTabela } from '../ui/tabela';
import { MenuLinha } from './MenuLinha';
import {
    Acao,
    Canal,
    Empty,
    Exibir,
    Icone,
    NomeBotao,
    Paginas,
    Rodape,
    Scroll,
    Tabela,
} from './ListaClientes.styles';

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
    emptyMessage: string;
    emptyHint?: string;
    emptyAction?: ReactNode;
    selectedId?: string;
    selectedIds?: ReadonlySet<string>;
    onSelect?: (id: string) => void;
    onEdit?: (id: string) => void;
    onToggle?: (id: string) => void;
    onToggleAll?: (ids: string[], checked: boolean) => void;
    onContact?: (cliente: Cliente) => void;
}

const coluna = criarColunas<Cliente>();

export const ListaClientes = ({
    clientes,
    emptyMessage,
    emptyHint,
    emptyAction,
    selectedId,
    selectedIds = new Set(),
    onSelect,
    onEdit,
    onToggle,
    onToggleAll,
    onContact,
}: ListaClientesProps) => {
    const [now] = useState(() => new Date());
    const [pageSize, setPageSize] = useStoredState(storageKey('clientes-por-pagina'), lerTamanho);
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
            coluna.display({ id: 'acoes', header: 'Ações', meta: { align: 'right', width: '130px' } }),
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
            <Empty role="status">
                <SearchX aria-hidden="true" />
                <p>{emptyMessage}</p>
                {emptyHint && <small>{emptyHint}</small>}
                {emptyAction}
            </Empty>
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
                    <NomeBotao type="button" onClick={() => onSelect?.(cliente.id)} disabled={!onSelect}>
                        <Avatar name={cliente.name} size={34} />
                        <strong>{cliente.name}</strong>
                    </NomeBotao>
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
                        <Acao
                            type="button"
                            aria-label={`Abrir ficha de ${cliente.name}`}
                            title="Abrir ficha"
                            disabled={!onSelect}
                            onClick={() => onSelect?.(cliente.id)}
                        >
                            <Eye size={17} aria-hidden="true" />
                        </Acao>
                        <Acao
                            type="button"
                            aria-label={`Editar ${cliente.name}`}
                            title="Editar"
                            disabled={!onEdit}
                            onClick={() => onEdit?.(cliente.id)}
                        >
                            <Pencil size={16} aria-hidden="true" />
                        </Acao>
                        <MenuLinha cliente={cliente} onContact={onContact} />
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div ref={tableRef}>
            <Scroll>
                <Tabela>
                    <thead>
                        <tr>
                            {table.getFlatHeaders().map((header) => {
                                const { id } = header.column;
                                const { align, width } = header.column.columnDef.meta ?? {};
                                const sorted = header.column.getIsSorted();
                                const SortIcon =
                                    sorted === 'asc'
                                        ? ArrowUp
                                        : sorted === 'desc'
                                          ? ArrowDown
                                          : ChevronsUpDown;
                                return (
                                    <th
                                        key={header.id}
                                        scope="col"
                                        data-col={id}
                                        data-align={align}
                                        style={width ? { width } : undefined}
                                        aria-sort={
                                            sorted === 'asc'
                                                ? 'ascending'
                                                : sorted === 'desc'
                                                  ? 'descending'
                                                  : undefined
                                        }
                                    >
                                        {id === 'selecao' ? (
                                            <input
                                                type="checkbox"
                                                aria-label="Selecionar clientes visíveis"
                                                checked={allShownSelected}
                                                disabled={!onToggleAll}
                                                onChange={({ target }) =>
                                                    onToggleAll?.(
                                                        shown.map((cliente) => cliente.id),
                                                        target.checked,
                                                    )
                                                }
                                            />
                                        ) : header.column.getCanSort() ? (
                                            <button
                                                type="button"
                                                onClick={header.column.getToggleSortingHandler()}
                                                data-sorted={sorted || undefined}
                                            >
                                                <table.FlexRender header={header} />
                                                <SortIcon size={13} aria-hidden="true" />
                                            </button>
                                        ) : (
                                            <table.FlexRender header={header} />
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id} aria-selected={row.original.id === selectedId}>
                                {row.getAllCells().map((cell) => (
                                    <td
                                        key={cell.id}
                                        data-col={cell.column.id}
                                        data-align={cell.column.columnDef.meta?.align}
                                    >
                                        {celula(cell.column.id, row.original)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </Tabela>
            </Scroll>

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

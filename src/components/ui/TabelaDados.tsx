import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { useTable, type PaginationState, type RowData, type SortingState } from '@tanstack/react-table';
import { recursosTabela, type ColunaTabela } from './tabela';
import { Paginacao, Scroll, Table } from './TabelaDados.styles';

interface TabelaDadosProps<Row extends RowData> {
    columns: ColunaTabela<Row>[];
    data: Row[];
    getRowId: (row: Row) => string;
    pageSize?: number;
    initialSorting?: SortingState;
    itemLabel?: string;
    rowProps?: (row: Row) => { 'aria-selected'?: boolean; onClick?: () => void; className?: string };
    footer?: ReactNode;
}

export const TabelaDados = <Row extends RowData>({
    columns,
    data,
    getRowId,
    pageSize,
    initialSorting = [],
    itemLabel = 'itens',
    rowProps,
    footer,
}: TabelaDadosProps<Row>) => {
    const [sorting, setSorting] = useState<SortingState>(initialSorting);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: pageSize ?? Number.MAX_SAFE_INTEGER,
    });

    const table = useTable({
        features: recursosTabela,
        columns,
        data,
        getRowId,
        state: { sorting, pagination },
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
    });

    const total = data.length;
    const first = pagination.pageIndex * pagination.pageSize;
    const last = Math.min(first + pagination.pageSize, total);
    const pageCount = table.getPageCount();

    return (
        <>
            <Scroll>
                <Table>
                    <thead>
                        {table.getHeaderGroups().map((group) => (
                            <tr key={group.id}>
                                {group.headers.map((header) => {
                                    const { align, width } = header.column.columnDef.meta ?? {};
                                    const sorted = header.column.getIsSorted();
                                    const canSort = header.column.getCanSort();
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
                                            {header.isPlaceholder ? null : canSort ? (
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
                        ))}
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id} {...rowProps?.(row.original)}>
                                {row.getAllCells().map((cell) => (
                                    <td key={cell.id} data-align={cell.column.columnDef.meta?.align}>
                                        <table.FlexRender cell={cell} />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Scroll>

            {(footer || (pageSize && pageCount > 1)) && (
                <Paginacao>
                    {footer}
                    {pageSize && pageCount > 1 && (
                        <>
                            <span aria-live="polite">
                                {first + 1}–{last} de {total} {itemLabel}
                            </span>
                            <div>
                                <button
                                    type="button"
                                    onClick={() => table.previousPage()}
                                    disabled={!table.getCanPreviousPage()}
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeft size={16} aria-hidden="true" />
                                </button>
                                <span>
                                    {pagination.pageIndex + 1} / {pageCount}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => table.nextPage()}
                                    disabled={!table.getCanNextPage()}
                                    aria-label="Próxima página"
                                >
                                    <ChevronRight size={16} aria-hidden="true" />
                                </button>
                            </div>
                        </>
                    )}
                </Paginacao>
            )}
        </>
    );
};

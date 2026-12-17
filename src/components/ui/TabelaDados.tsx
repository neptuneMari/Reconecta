import { useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTable, type PaginationState, type RowData, type SortingState } from '@tanstack/react-table';
import { TableView } from './TableView';
import { recursosTabela, type ColunaTabela } from './tabela';
import { Paginacao } from './TabelaDados.styles';

interface TabelaDadosProps<Row extends RowData> {
    columns: ColunaTabela<Row>[];
    data: Row[];
    getRowId: (row: Row) => string;
    pageSize?: number;
    initialSorting?: SortingState;
    itemLabel?: string;
    rowProps?: (row: Row) => { 'aria-selected'?: boolean; onClick?: () => void; className?: string };
    footer?: ReactNode;
    freezeFirstColumn?: boolean;
    freezeLastColumn?: boolean;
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
    freezeFirstColumn = false,
    freezeLastColumn = false,
}: TabelaDadosProps<Row>) => {
    const [sorting, setSorting] = useState<SortingState>(initialSorting);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: pageSize ?? Number.MAX_SAFE_INTEGER,
    });

    // Clamp the page when filtering or deleting records, without resetting sorting.
    const effectiveSize = pageSize ?? Number.MAX_SAFE_INTEGER;
    const maxPage = Math.max(0, Math.ceil(data.length / effectiveSize) - 1);
    const effectivePagination = {
        pageSize: effectiveSize,
        pageIndex: Math.min(pagination.pageIndex, maxPage),
    };
    if (pagination.pageSize !== effectiveSize || pagination.pageIndex > maxPage)
        setPagination(effectivePagination);

    const table = useTable({
        features: recursosTabela,
        columns,
        data,
        getRowId,
        state: { sorting, pagination: effectivePagination },
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
    });

    const total = data.length;
    const first = effectivePagination.pageIndex * effectivePagination.pageSize;
    const last = Math.min(first + effectivePagination.pageSize, total);
    const pageCount = table.getPageCount();

    return (
        <>
            <TableView
                table={table}
                total={total}
                itemLabel={itemLabel}
                rowProps={rowProps}
                freezeFirstColumn={freezeFirstColumn}
                freezeLastColumn={freezeLastColumn}
            />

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
                                    {effectivePagination.pageIndex + 1} / {pageCount}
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

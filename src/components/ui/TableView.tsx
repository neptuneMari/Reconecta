import { type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { type RowData, type ReactTable } from '@tanstack/react-table';
import { useTableScroll } from './useTableScroll';
import { type RecursosTabela } from './tabela';
import { Scroll, Table, Tr, Th, Td, SortButton, EmptyCell } from './TabelaDados.styles';

interface Props<Row extends RowData> {
    table: ReactTable<RecursosTabela, Row>;
    total: number;
    itemLabel: string;
    rowProps?: (row: Row) => {
        'aria-selected'?: boolean;
        'data-checked'?: boolean;
        onClick?: () => void;
        className?: string;
    };
    renderHeader?: (id: string) => ReactNode;
    renderCell?: (id: string, row: Row) => ReactNode;
    freezeFirstColumn?: boolean;
    freezeLastColumn?: boolean;
    className?: string;
    density?: 'compacta' | 'confortavel';
}

export function TableView<Row extends RowData>({
    table,
    total,
    itemLabel,
    rowProps,
    renderHeader,
    renderCell,
    freezeFirstColumn,
    freezeLastColumn,
    className,
    density,
}: Props<Row>) {
    const scrollRef = useTableScroll();
    const pin = (index: number, length: number) =>
        freezeFirstColumn && index === 0
            ? 'left'
            : freezeLastColumn && index === length - 1
              ? 'right'
              : undefined;
    return (
        <Scroll
            ref={scrollRef}
            className={className}
            data-density={density}
            tabIndex={0}
            role="region"
            aria-label={`Tabela de ${itemLabel}`}
        >
            <Table>
                <thead>
                    {table.getHeaderGroups().map((group) => (
                        <Tr key={group.id}>
                            {group.headers.map((header, index) => {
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
                                    <Th
                                        $pin={pin(index, group.headers.length)}
                                        key={header.id}
                                        data-col={header.column.id}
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
                                        {header.isPlaceholder
                                            ? null
                                            : (renderHeader?.(header.column.id) ??
                                              (canSort ? (
                                                  <SortButton
                                                      type="button"
                                                      onClick={header.column.getToggleSortingHandler()}
                                                      data-sorted={sorted || undefined}
                                                  >
                                                      <table.FlexRender header={header} />
                                                      <SortIcon size={13} aria-hidden="true" />
                                                  </SortButton>
                                              ) : (
                                                  <table.FlexRender header={header} />
                                              )))}
                                    </Th>
                                );
                            })}
                        </Tr>
                    ))}
                </thead>
                <tbody>
                    {total === 0 && (
                        <Tr>
                            <EmptyCell colSpan={Math.max(1, table.getFlatHeaders().length)}>
                                Nenhum {itemLabel === 'itens' ? 'item' : 'registro'} encontrado.
                            </EmptyCell>
                        </Tr>
                    )}
                    {table.getRowModel().rows.map((row) => (
                        <Tr key={row.id} {...rowProps?.(row.original)}>
                            {row.getAllCells().map((cell, index, cells) => (
                                <Td
                                    key={cell.id}
                                    data-col={cell.column.id}
                                    $pin={pin(index, cells.length)}
                                    $truncate={cell.column.columnDef.meta?.truncate}
                                    data-align={cell.column.columnDef.meta?.align}
                                >
                                    {renderCell ? (
                                        renderCell(cell.column.id, row.original)
                                    ) : (
                                        <table.FlexRender cell={cell} />
                                    )}
                                </Td>
                            ))}
                        </Tr>
                    ))}
                </tbody>
            </Table>
        </Scroll>
    );
}

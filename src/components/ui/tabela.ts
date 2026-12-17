import {
    createColumnHelper,
    createPaginatedRowModel,
    createSortedRowModel,
    rowPaginationFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_basic,
    sortFn_datetime,
    sortFn_text,
    tableFeatures,
    type CellData,
    type ColumnDef,
    type RowData,
    type TableFeatures,
} from '@tanstack/react-table';

declare module '@tanstack/table-core' {
    interface ColumnMeta<
        in out TFeatures extends TableFeatures,
        in out TData extends RowData,
        TValue extends CellData = CellData,
    > {
        align?: 'left' | 'right';
        width?: string;
        truncate?: boolean;
    }
}

export const recursosTabela = tableFeatures({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns: {
        alphanumeric: sortFn_alphanumeric,
        text: sortFn_text,
        datetime: sortFn_datetime,
        basic: sortFn_basic,
    },
    rowPaginationFeature,
    paginatedRowModel: createPaginatedRowModel(),
});

export type RecursosTabela = typeof recursosTabela;
export type ColunaTabela<Row extends RowData> = ColumnDef<RecursosTabela, Row, any>;
export const criarColunas = <Row extends RowData>() => createColumnHelper<RecursosTabela, Row>();

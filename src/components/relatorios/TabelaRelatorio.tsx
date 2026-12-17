import type { RowData, SortingState } from '@tanstack/react-table';
import { TabelaDados } from '../ui/TabelaDados';
import type { ColunaTabela } from '../ui/tabela';
import { Sangria } from './TabelaRelatorio.styles';

interface TabelaRelatorioProps<Row extends RowData> {
    columns: ColunaTabela<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
    pageSize?: number;
    initialSorting?: SortingState;
    itemLabel?: string;
}

export const TabelaRelatorio = <Row extends RowData>({
    columns,
    rows,
    rowKey,
    ...rest
}: TabelaRelatorioProps<Row>) => (
    <Sangria>
        <TabelaDados columns={columns} data={rows} getRowId={rowKey} freezeFirstColumn {...rest} />
    </Sangria>
);

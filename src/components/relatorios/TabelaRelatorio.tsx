import type { ReactNode } from 'react';
import { Scroll, Table } from './TabelaRelatorio.styles';

export interface TableColumn<Row> {
    label: string;
    render: (row: Row) => ReactNode;
    align?: 'left' | 'right';
}

interface TabelaRelatorioProps<Row> {
    columns: TableColumn<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
}

export const TabelaRelatorio = <Row,>({ columns, rows, rowKey }: TabelaRelatorioProps<Row>) => (
    <Scroll>
        <Table>
            <thead>
                <tr>
                    {columns.map(({ label, align }) => (
                        <th key={label} scope="col" data-align={align}>
                            {label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                    <tr key={rowKey(row)}>
                        {columns.map(({ label, render, align }) => (
                            <td key={label} data-align={align}>
                                {render(row)}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </Table>
    </Scroll>
);

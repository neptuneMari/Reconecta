import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Table } from '../spreadsheets/ImportCard.styles';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Empty, Scroll } from './ReportTableCard.styles';

export interface TableColumn<Row> {
    label: string;
    render: (row: Row) => ReactNode;
}

interface ReportTableCardProps<Row> {
    id: string;
    title: string;
    subtitle: string;
    icon: LucideIcon;
    tone?: 'soft' | 'dark';
    emptyMessage: string;
    columns: TableColumn<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
}

export const ReportTableCard = <Row,>({
    id,
    title,
    subtitle,
    icon: Icon,
    tone = 'soft',
    emptyMessage,
    columns,
    rows,
    rowKey,
}: ReportTableCardProps<Row>) => (
    <Card aria-labelledby={id}>
        <CardHeader
            titleId={id}
            title={title}
            subtitle={subtitle}
            icon={
                <IconTile $tone={tone}>
                    <Icon size={22} aria-hidden="true" />
                </IconTile>
            }
        />
        {rows.length === 0 ? (
            <Empty>{emptyMessage}</Empty>
        ) : (
            <Scroll>
                <Table>
                    <thead>
                        <tr>
                            {columns.map(({ label }) => (
                                <th key={label} scope="col">
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={rowKey(row)}>
                                {columns.map(({ label, render }) => (
                                    <td key={label}>{render(row)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Scroll>
        )}
    </Card>
);

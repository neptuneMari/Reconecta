import type { ReactNode } from 'react';
import { Download, FileDown, History, UserCheck } from 'lucide-react';
import type { RegistroImportacao } from '../../hooks/useHistoricoImportacoes';
import type { PreviaImportacao } from '../../services/planilha';
import type { Cliente } from '../../types/cliente';
import { formatDateTime } from '../../utils/format';
import { getForwarded } from '../../utils/clientes';
import { CartaoImportacao } from '../planilhas/CartaoImportacao';
import { Table } from '../planilhas/CartaoImportacao.styles';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Grid, Column, Text, Buttons, Scroll, Empty } from './PlanilhasPage.styles';

interface PlanilhasPageProps {
    clientes: Cliente[];
    logs: RegistroImportacao[];
    syncPanel: ReactNode;
    onImport: (preview: PreviaImportacao) => void;
    onExport: () => void;
    onExportForwarded: () => void;
    onDownloadTemplate: () => void;
}

export const PlanilhasPage = ({
    clientes,
    logs,
    syncPanel,
    onImport,
    onExport,
    onExportForwarded,
    onDownloadTemplate,
}: PlanilhasPageProps) => {
    const forwarded = getForwarded(clientes).length;

    return (
        <Grid>
            <Column>
                <CartaoImportacao clientes={clientes} onConfirm={onImport} />

                <Card aria-labelledby="imports-title">
                    <CardHeader
                        titleId="imports-title"
                        title="Planilhas importadas"
                        icon={
                            <IconTile $tone="soft">
                                <History size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    {logs.length === 0 ? (
                        <Empty>Nenhuma planilha importada ainda.</Empty>
                    ) : (
                        <Scroll>
                            <Table>
                                <thead>
                                    <tr>
                                        <th scope="col">Arquivo</th>
                                        <th scope="col">Data</th>
                                        <th scope="col">Linhas</th>
                                        <th scope="col">Importados</th>
                                        <th scope="col">Duplicados</th>
                                        <th scope="col">Erros</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log) => (
                                        <tr key={log.id}>
                                            <td>{log.fileName}</td>
                                            <td>{formatDateTime(log.date)}</td>
                                            <td>{log.totalRows}</td>
                                            <td>{log.imported}</td>
                                            <td>{log.duplicates}</td>
                                            <td>{log.errors}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Scroll>
                    )}
                </Card>
            </Column>

            <Column>
                {syncPanel}

                <Card aria-labelledby="export-title">
                    <CardHeader
                        titleId="export-title"
                        title="Exportar e modelo"
                        icon={
                            <IconTile $tone="dark">
                                <FileDown size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    <Text>
                        Exporte todos os clientes, só os encaminhados (para entregar ao especialista) ou baixe
                        o modelo para preencher uma nova lista de clientes.
                    </Text>
                    <Buttons>
                        <Button onClick={onExport} disabled={clientes.length === 0}>
                            <Download size={18} aria-hidden="true" />
                            Exportar clientes (.xlsx)
                        </Button>
                        <Button $variant="secondary" onClick={onExportForwarded} disabled={forwarded === 0}>
                            <UserCheck size={18} aria-hidden="true" />
                            Exportar encaminhados ao especialista ({forwarded})
                        </Button>
                        <Button $variant="secondary" onClick={onDownloadTemplate}>
                            <FileDown size={18} aria-hidden="true" />
                            Baixar modelo de importação
                        </Button>
                    </Buttons>
                </Card>
            </Column>
        </Grid>
    );
};

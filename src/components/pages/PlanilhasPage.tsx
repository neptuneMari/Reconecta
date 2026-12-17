import type { ReactNode } from 'react';
import { Download, FileDown, History, UserCheck } from 'lucide-react';
import type { RegistroImportacao } from '../../hooks/useHistoricoImportacoes';
import type { PreviaImportacao } from '../../services/planilha';
import type { Cliente } from '../../types/cliente';
import { formatDateTime } from '../../utils/format';
import { getForwarded } from '../../utils/clientes';
import { CartaoImportacao } from '../planilhas/CartaoImportacao';
import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas } from '../ui/tabela';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Grid, Column, Text, Buttons, Empty } from './PlanilhasPage.styles';

const col = criarColunas<RegistroImportacao>();
const logColumns = [
    col.accessor('fileName', { header: 'Arquivo' }),
    col.accessor('date', { header: 'Data', cell: (info) => formatDateTime(info.getValue()) }),
    col.accessor('totalRows', { header: 'Linhas', meta: { align: 'right' } }),
    col.accessor('imported', { header: 'Importados', meta: { align: 'right' } }),
    col.accessor('duplicates', { header: 'Duplicados', meta: { align: 'right' } }),
    col.accessor('errors', { header: 'Erros', meta: { align: 'right' } }),
];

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
                        <TabelaDados
                            columns={logColumns}
                            data={logs}
                            getRowId={(row) => row.id}
                            pageSize={10}
                            itemLabel="importações"
                            freezeFirstColumn
                        />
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

import { Download, FilePlus2, FileSpreadsheet, FolderOpen, RefreshCw, Unplug } from 'lucide-react';
import type { SyncStatus } from '../../hooks/useSpreadsheet';
import { pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Notice } from '../ui/Notice';
import { Status, Dot, Actions, ExcelButton } from './SpreadsheetPanel.styles';

interface SpreadsheetPanelProps {
    isSupported: boolean;
    fileName?: string;
    rememberedFileName?: string;
    status: SyncStatus;
    total: number;
    onConnectNew: () => void;
    onConnectExisting: () => void;
    onReconnect: () => void;
    onDisconnect: () => void;
    onRetry: () => void;
    onDownload: () => void;
}

const statusText: Record<SyncStatus, string> = {
    disconnected: 'Nenhuma planilha conectada',
    'needs-permission': 'Aguardando sua autorização',
    saving: 'Salvando…',
    saved: 'Atualizada automaticamente',
    error: 'Não foi possível salvar',
};

const TONES: Record<SyncStatus, 'ok' | 'idle' | 'error'> = {
    disconnected: 'idle',
    'needs-permission': 'idle',
    saving: 'ok',
    saved: 'ok',
    error: 'error',
};

export const SpreadsheetPanel = ({
    isSupported,
    fileName,
    rememberedFileName,
    status,
    total,
    onConnectNew,
    onConnectExisting,
    onReconnect,
    onDisconnect,
    onRetry,
    onDownload,
}: SpreadsheetPanelProps) => {
    const isConnected = Boolean(fileName);
    const needsPermission = status === 'needs-permission' && Boolean(rememberedFileName);
    const tone = TONES[status];

    return (
        <Card aria-labelledby="spreadsheet-title">
            <CardHeader
                titleId="spreadsheet-title"
                title="Planilha do Excel"
                subtitle={pluralize(total, 'cliente registrado', 'clientes registrados')}
                icon={
                    <IconTile $tone="green">
                        <FileSpreadsheet size={22} aria-hidden="true" />
                    </IconTile>
                }
            />

            <Status $tone={tone} aria-live="polite">
                <Dot $tone={tone} aria-hidden="true" />
                <div>
                    <strong>{fileName ?? rememberedFileName ?? 'Sem arquivo'}</strong>
                    <span>{statusText[status]}</span>
                </div>
            </Status>

            {status === 'error' && (
                <Notice $tone="warning" role="alert">
                    <p>Se a planilha estiver aberta no Excel, feche-a e clique em “Tentar de novo”.</p>
                </Notice>
            )}

            <Actions>
                {needsPermission && (
                    <ExcelButton onClick={onReconnect}>
                        <RefreshCw size={18} aria-hidden="true" />
                        Reconectar planilha
                    </ExcelButton>
                )}
                {isSupported && !isConnected && (
                    <>
                        {!needsPermission && (
                            <ExcelButton onClick={onConnectNew}>
                                <FilePlus2 size={18} aria-hidden="true" />
                                Criar nova planilha
                            </ExcelButton>
                        )}
                        <Button $variant="secondary" onClick={onConnectExisting}>
                            <FolderOpen size={18} aria-hidden="true" />
                            Abrir planilha existente
                        </Button>
                        {needsPermission && (
                            <Button $variant="ghost" onClick={onConnectNew}>
                                <FilePlus2 size={18} aria-hidden="true" />
                                Criar nova planilha
                            </Button>
                        )}
                    </>
                )}
                {status === 'error' && (
                    <Button onClick={onRetry}>
                        <RefreshCw size={18} aria-hidden="true" />
                        Tentar de novo
                    </Button>
                )}
                <Button $variant="ghost" onClick={onDownload} disabled={total === 0}>
                    <Download size={18} aria-hidden="true" />
                    Baixar uma cópia (.xlsx)
                </Button>
                {isConnected && (
                    <Button $variant="ghost" onClick={onDisconnect}>
                        <Unplug size={18} aria-hidden="true" />
                        Desconectar planilha
                    </Button>
                )}
            </Actions>

            {!isSupported && (
                <Notice $tone="warning">
                    <p>
                        Para a planilha ser atualizada sozinha, abra a ferramenta no Google Chrome ou no
                        Microsoft Edge. Neste navegador, use “Baixar uma cópia”.
                    </p>
                </Notice>
            )}
        </Card>
    );
};

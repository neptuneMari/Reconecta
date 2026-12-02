import { Download, FileSpreadsheet, OctagonAlert } from 'lucide-react';
import { Button } from '../ui/Button';
import { Actions } from './BackupBanner.styles';
import { ErrorBanner } from './StorageErrorBanner.styles';

interface StorageErrorBannerProps {
    isSpreadsheetConnected: boolean;
    isSupported: boolean;
    onOpenSpreadsheets: () => void;
    onDownload: () => void;
}

export const StorageErrorBanner = ({
    isSpreadsheetConnected,
    isSupported,
    onOpenSpreadsheets,
    onDownload,
}: StorageErrorBannerProps) => (
    <ErrorBanner role="alert">
        <OctagonAlert size={24} aria-hidden="true" />
        <p>
            <strong>O navegador não conseguiu salvar as últimas mudanças.</strong>{' '}
            {isSpreadsheetConnected
                ? 'Elas continuam sendo gravadas na planilha do Excel, mas não ficam guardadas no navegador.'
                : 'Se esta aba for fechada, elas se perdem. Baixe uma cópia em Excel agora.'}{' '}
            O armazenamento do navegador pode estar cheio.
        </p>
        <Actions>
            <Button onClick={onDownload}>
                <Download size={16} aria-hidden="true" />
                Baixar cópia em Excel
            </Button>
            {isSupported && !isSpreadsheetConnected && (
                <Button $variant="ghost" onClick={onOpenSpreadsheets}>
                    <FileSpreadsheet size={16} aria-hidden="true" />
                    Conectar planilha
                </Button>
            )}
        </Actions>
    </ErrorBanner>
);

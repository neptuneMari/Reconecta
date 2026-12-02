import { Download, FileSpreadsheet, RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from '../ui/Button';
import { Banner, Actions } from './BackupBanner.styles';

interface BackupBannerProps {
    total: number;
    isSupported: boolean;
    rememberedFileName?: string;
    onReconnect: () => void;
    onOpenSpreadsheets: () => void;
    onDownload: () => void;
    onDismiss: () => void;
}

export const BackupBanner = ({
    total,
    isSupported,
    rememberedFileName,
    onReconnect,
    onOpenSpreadsheets,
    onDownload,
    onDismiss,
}: BackupBannerProps) => (
    <Banner role="status">
        <TriangleAlert size={24} aria-hidden="true" />
        <p>
            <strong>
                {total === 1 ? 'Seu cliente está salvo' : `Seus ${total} clientes estão salvos`} só neste
                navegador.
            </strong>{' '}
            Se os dados de navegação forem limpos, tudo se perde.{' '}
            {isSupported
                ? 'Conecte a planilha do Excel para manter uma cópia atualizada.'
                : 'Baixe uma cópia em Excel de tempos em tempos.'}
        </p>
        <Actions>
            {rememberedFileName ? (
                <Button onClick={onReconnect}>
                    <RefreshCw size={16} aria-hidden="true" />
                    Reconectar {rememberedFileName}
                </Button>
            ) : isSupported ? (
                <Button onClick={onOpenSpreadsheets}>
                    <FileSpreadsheet size={16} aria-hidden="true" />
                    Conectar planilha
                </Button>
            ) : (
                <Button onClick={onDownload}>
                    <Download size={16} aria-hidden="true" />
                    Baixar cópia em Excel
                </Button>
            )}
            <Button $variant="ghost" onClick={onDismiss}>
                Lembrar depois
            </Button>
        </Actions>
    </Banner>
);

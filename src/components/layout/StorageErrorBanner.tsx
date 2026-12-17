import { Download, FileSpreadsheet, OctagonAlert, RotateCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { Actions } from './AvisoBackup.styles';
import { ErrorBanner } from './StorageErrorBanner.styles';

interface StorageErrorBannerProps {
    isReadFailure?: boolean;
    isPlanilhaConectada: boolean;
    isSupported: boolean;
    onOpenPlanilhas: () => void;
    onDownload: () => void;
}

export const StorageErrorBanner = ({
    isReadFailure = false,
    isPlanilhaConectada,
    isSupported,
    onOpenPlanilhas,
    onDownload,
}: StorageErrorBannerProps) =>
    isReadFailure ? (
        <ErrorBanner role="alert">
            <OctagonAlert size={24} aria-hidden="true" />
            <p>
                <strong>O navegador não conseguiu carregar os clientes salvos.</strong> Recarregue a página.
                {isPlanilhaConectada
                    ? 'Se o aviso continuar, confira a última cópia gravada na planilha do Excel.'
                    : 'Se o aviso continuar, confira seu backup mais recente.'}
            </p>
            <Actions>
                <Button onClick={() => window.location.reload()}>
                    <RotateCw size={16} aria-hidden="true" />
                    Recarregar a página
                </Button>
            </Actions>
        </ErrorBanner>
    ) : (
        <ErrorBanner role="alert">
            <OctagonAlert size={24} aria-hidden="true" />
            <p>
                <strong>O navegador não conseguiu salvar as últimas mudanças.</strong>{' '}
                {isPlanilhaConectada
                    ? 'Elas continuam sendo gravadas na planilha do Excel, mas não ficam guardadas no navegador.'
                    : 'Se esta aba for fechada, elas se perdem. Baixe uma cópia em Excel agora.'}{' '}
                O armazenamento do navegador pode estar cheio.
            </p>
            <Actions>
                <Button onClick={onDownload}>
                    <Download size={16} aria-hidden="true" />
                    Baixar cópia em Excel
                </Button>
                {isSupported && !isPlanilhaConectada && (
                    <Button $variant="ghost" onClick={onOpenPlanilhas}>
                        <FileSpreadsheet size={16} aria-hidden="true" />
                        Conectar planilha
                    </Button>
                )}
            </Actions>
        </ErrorBanner>
    );

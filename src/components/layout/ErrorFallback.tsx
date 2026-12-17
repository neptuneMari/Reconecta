import type { FallbackProps } from 'react-error-boundary';
import { OctagonAlert, RotateCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { Actions, Box, Screen } from './ErrorFallback.styles';

export const ErrorFallback = ({ resetErrorBoundary }: FallbackProps) => (
    <Screen>
        <Box role="alert">
            <OctagonAlert size={40} aria-hidden="true" />
            <h1>Algo deu errado nesta tela</h1>
            <p>
                Os dados já gravados não são apagados por esta tela de erro. Tente de novo; se o problema
                continuar, recarregue a página.
            </p>
            <Actions>
                <Button onClick={resetErrorBoundary}>Tentar de novo</Button>
                <Button $variant="secondary" onClick={() => window.location.reload()}>
                    <RotateCw size={16} aria-hidden="true" />
                    Recarregar a página
                </Button>
            </Actions>
        </Box>
    </Screen>
);

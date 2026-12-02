import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from 'react-error-boundary';
import { ThemeProvider } from 'styled-components';
import { App } from './App';
import { ErrorFallback } from './components/layout/ErrorFallback';
import { SettingsProvider } from './context/SettingsContext';
import { migrateFromLocalStorage } from './services/legacyMigration';
import { GlobalStyle } from './styles/GlobalStyle';
import { theme } from './styles/theme';

const logRenderError = (error: unknown) => console.error('Erro ao desenhar a tela.', error);

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('Elemento #root não encontrado no index.html');
}

const renderApp = () =>
    createRoot(rootElement).render(
        <StrictMode>
            <ThemeProvider theme={theme}>
                <GlobalStyle />
                <ErrorBoundary FallbackComponent={ErrorFallback} onError={logRenderError}>
                    <SettingsProvider>
                        <App />
                    </SettingsProvider>
                </ErrorBoundary>
            </ThemeProvider>
        </StrictMode>,
    );

migrateFromLocalStorage()
    .catch((error: unknown) => console.error('Não foi possível migrar os clientes antigos.', error))
    .finally(renderApp);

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
import { PortaoSenha } from './components/layout/TelaBloqueio';
import { ConfiguracoesProvider } from './context/ConfiguracoesContext';
import { migrateFromLocalStorage } from './services/legacyMigration';
import { renameStoredData } from './services/storageRename';
import { seedDemo } from './services/demo';
import { IS_DEMO } from './services/storageNames';
import { GlobalStyle } from './styles/GlobalStyle';
import { aplicarTemaInicial } from './styles/aparencia';
import { theme } from './styles/theme';

aplicarTemaInicial();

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
                    <PortaoSenha>
                        <ConfiguracoesProvider>
                            <App />
                        </ConfiguracoesProvider>
                    </PortaoSenha>
                </ErrorBoundary>
            </ThemeProvider>
        </StrictMode>,
    );

const prepareData = (): Promise<unknown> =>
    IS_DEMO
        ? seedDemo().catch((error: unknown) =>
              console.error('Não foi possível montar a demonstração.', error),
          )
        : renameStoredData()
              .catch((error: unknown) => console.error('Não foi possível renomear os dados salvos.', error))
              .then(migrateFromLocalStorage)
              .catch((error: unknown) =>
                  console.error('Não foi possível migrar os clientes antigos.', error),
              );

void prepareData().finally(renderApp);

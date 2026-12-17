import { TooltipProvider } from './components/ui/Tooltip';
import { FeedbackToaster } from './components/ui/FeedbackToaster';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import { StrictMode, lazy, Suspense } from 'react';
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
import { IS_DEMO, migrateFeatureStorage } from './services/storageNames';
import { GlobalStyle } from './styles/GlobalStyle';
import { aplicarTemaInicial } from './styles/aparencia';
import { iniciarPreferenciasVisuais } from './styles/preferenciasVisuais';
import { theme } from './styles/theme';

aplicarTemaInicial();
iniciarPreferenciasVisuais();

const logRenderError = (error: unknown) => console.error('Erro ao desenhar a tela.', error);

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('Elemento #root não encontrado no index.html');
}

const showDesignSystem =
    import.meta.env.DEV && new URLSearchParams(window.location.search).has('design-system');
const DesignSystemPage = lazy(() =>
    import('./components/pages/DesignSystemPage').then((module) => ({ default: module.DesignSystemPage })),
);

const renderApp = () =>
    createRoot(rootElement).render(
        <StrictMode>
            <ThemeProvider theme={theme}>
                <GlobalStyle />
                <TooltipProvider delayDuration={350}>
                    <ErrorBoundary FallbackComponent={ErrorFallback} onError={logRenderError}>
                        <PortaoSenha>
                            <ConfiguracoesProvider>
                                {showDesignSystem ? (
                                    <Suspense fallback={<p>Carregando componentes…</p>}>
                                        <DesignSystemPage />
                                    </Suspense>
                                ) : (
                                    <App />
                                )}
                                <FeedbackToaster />
                            </ConfiguracoesProvider>
                        </PortaoSenha>
                    </ErrorBoundary>
                </TooltipProvider>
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

void prepareData().finally(() => {
    try {
        migrateFeatureStorage();
    } catch (error) {
        console.error('Não foi possível migrar tarefas e modelos.', error);
    }
    renderApp();
});

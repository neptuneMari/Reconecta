import { lazy, Suspense, useMemo, useState } from 'react';
import { FluxoContato } from './components/fluxo/FluxoContato';
import { BarraFila, BarraFilaConcluida } from './components/inicio/BarraFila';
import { AvisoBackup } from './components/layout/AvisoBackup';
import { AvisoDemo } from './components/layout/AvisoDemo';
import { PageHeader } from './components/layout/PageHeader';
import { AvisoEmpresaPadrao } from './components/layout/AvisoEmpresaPadrao';
import { DialogoBoasVindas } from './components/layout/DialogoBoasVindas';
import { PAGES } from './components/layout/pages';
import { Sidebar } from './components/layout/Sidebar';
import { StorageErrorBanner } from './components/layout/StorageErrorBanner';
import { Topbar } from './components/layout/Topbar';
import { ClientesPage } from './components/pages/ClientesPage';
import type { FiltroClientes } from './utils/filtrosClientes';
import { InicioPage } from './components/pages/InicioPage';
import { PainelDados } from './components/configuracoes/PainelDados';
import { PainelPlanilha } from './components/planilhas/PainelPlanilha';
import { UndoToast } from './components/ui/UndoToast';
import { AcoesClientesContext, type AcoesClientes } from './context/useAcoesClientes';
import { useConfiguracoes } from './context/useConfiguracoes';
import { useNavegacao } from './hooks/useNavegacao';
import { prefillFromCliente, type FlowPrefill } from './hooks/useFluxoContato';
import { useFilaContatos } from './hooks/useFilaContatos';
import { useClientes } from './hooks/useClientes';
import { useIniciarContato } from './hooks/useIniciarContato';
import { useHistoricoImportacoes } from './hooks/useHistoricoImportacoes';
import { usePlanilha } from './hooks/usePlanilha';
import { useUndoToasts } from './hooks/useUndoToasts';
import {
    countIssues,
    downloadForwarded,
    downloadPlanilha,
    downloadTemplate,
    type PreviaImportacao,
} from './services/planilha';
import { useStorageFailure, useStorageReadFailure } from './services/storageHealth';
import { IS_DEMO } from './services/storageNames';
import { isEmpresaPadrao } from './utils/configuracoes';
import type { TentativaContato, Cliente } from './types/cliente';
import { buildAvisos, type DestinoAviso } from './utils/avisos';
import { countEnviadosHoje } from './utils/envio';
import { Shell, Main } from './App.styles';

// Páginas abertas com menos frequência: o código delas só é baixado quando alguém as abre.
const RelatoriosPage = lazy(() =>
    import('./components/pages/RelatoriosPage').then((module) => ({ default: module.RelatoriosPage })),
);
const PlanilhasPage = lazy(() =>
    import('./components/pages/PlanilhasPage').then((module) => ({ default: module.PlanilhasPage })),
);
const ConfiguracoesPage = lazy(() =>
    import('./components/pages/ConfiguracoesPage').then((module) => ({ default: module.ConfiguracoesPage })),
);

const NOTIFICATION_FILTERS: Record<Exclude<DestinoAviso, 'planilhas'>, FiltroClientes> = {
    'clientes-aguardando': 'Aguardando resposta',
    'clientes-pendentes': 'Pendente',
    'clientes-interessados': 'Interessado',
    'clientes-ligar': 'Para ligar',
};

export const App = () => {
    const cadastro = useClientes();
    const { clientes } = cadastro;
    const spreadsheet = usePlanilha({
        clientes,
        isReady: cadastro.isLoaded,
        onImport: cadastro.mergeClientes,
    });
    const importHistory = useHistoricoImportacoes();
    const { configuracoes } = useConfiguracoes();
    const nav = useNavegacao();
    const flow = useIniciarContato(() => nav.showView('inicio'));
    const undo = useUndoToasts();
    const { clienteExcluido, registered } = undo;
    const filaContatos = useFilaContatos(clientes, configuracoes.notifications, flow.openFlow);
    const { queue, finished } = filaContatos;
    const [isBackupBannerDismissed, setIsBackupBannerDismissed] = useState(false);
    const hasStorageFailure = useStorageFailure();
    const hasStorageReadFailure = useStorageReadFailure();

    const sentToday = useMemo(() => countEnviadosHoje(clientes), [clientes]);
    const pendingCount = useMemo(
        () => clientes.filter(({ status }) => status === 'Pendente').length,
        [clientes],
    );
    const notifications = useMemo(
        () => buildAvisos(clientes, configuracoes.notifications, Boolean(spreadsheet.fileName)),
        [clientes, configuracoes.notifications, spreadsheet.fileName],
    );

    const showAvisoEmpresa =
        !IS_DEMO &&
        Boolean(configuracoes.company.senderName.trim()) &&
        isEmpresaPadrao(configuracoes.company) &&
        nav.view !== 'configuracoes';

    const showBackupBanner =
        !IS_DEMO &&
        !hasStorageFailure &&
        clientes.length > 0 &&
        !spreadsheet.fileName &&
        configuracoes.notifications.spreadsheetEnabled &&
        !isBackupBannerDismissed &&
        nav.view !== 'planilhas';

    const startFlow = (data?: FlowPrefill) => {
        filaContatos.stop();
        flow.openFlow(data);
    };

    const openCliente = (id: string) => nav.openClientes('Todos', id);
    const openPlanilhas = () => nav.navigate('planilhas');

    const handleAviso = (target: DestinoAviso) =>
        target === 'planilhas' ? openPlanilhas() : nav.openClientes(NOTIFICATION_FILTERS[target]);

    const handleImportacao = ({ valid, fileName, totalRows, issues }: PreviaImportacao) => {
        cadastro.importClientes(valid, fileName);
        importHistory.addLog({ fileName, totalRows, imported: valid.length, ...countIssues(issues) });
    };

    const handleDelete = async (id: string) => {
        const cliente = clientes.find((item) => item.id === id);
        const isDeleted = await cadastro.deleteCliente(id);
        if (isDeleted) undo.showDeleted(cliente ?? null);
    };

    const handleAttempt = async (attempt: TentativaContato, previous?: Cliente) => {
        const isSaved = await cadastro.registerAttempt(attempt);
        if (isSaved) undo.showRegistered(attempt, previous);
    };

    const handleClearData = () => {
        spreadsheet.disconnect();
        cadastro.clearClientes();
        importHistory.clearLogs();
        undo.closeDeleted();
    };

    const exportForwarded = () => void downloadForwarded(clientes);

    const acoesClientes: AcoesClientes = {
        contact: (cliente) => startFlow(prefillFromCliente(cliente)),
        edit: cadastro.editCliente,
        setResponse: cadastro.setResponse,
        setResponseMany: (ids, response) => ids.forEach((id) => cadastro.setResponse(id, response)),
        registerCall: cadastro.registerCall,
        optOut: cadastro.optOut,
        optOutMany: (ids) => ids.forEach((id) => cadastro.optOut(id)),
        remove: (id) => void handleDelete(id),
    };

    const flowSection = (
        <>
            {queue && (
                <BarraFila
                    kind={queue.kind}
                    position={filaContatos.position}
                    total={filaContatos.total}
                    name={filaContatos.current?.name ?? flow.prefill?.name ?? ''}
                    onSkip={filaContatos.advance}
                    onExit={() => startFlow()}
                />
            )}
            {finished && (
                <BarraFilaConcluida
                    kind={finished.kind}
                    count={finished.count}
                    onClose={filaContatos.closeFinished}
                />
            )}
            <FluxoContato
                key={flow.flowKey}
                prefill={flow.prefill}
                findByPhone={cadastro.findByPhone}
                isOptedOut={cadastro.isOptedOut}
                findByEmail={cadastro.findByEmail}
                isEmailOptedOut={cadastro.isEmailOptedOut}
                onAttempt={handleAttempt}
                sentToday={sentToday}
                onFinish={() => (queue ? filaContatos.advance() : flow.clearPrefill())}
            />
        </>
    );

    return (
        <Shell>
            <Sidebar
                view={nav.view}
                counts={{ clientes: pendingCount }}
                sentToday={sentToday}
                onNavigate={nav.navigateFromMenu}
            />

            <div>
                <Topbar
                    query={nav.query}
                    onQueryChange={nav.changeQuery}
                    notifications={notifications}
                    onOpenTarget={handleAviso}
                />

                <Main>
                    {IS_DEMO && <AvisoDemo />}

                    {hasStorageFailure && (
                        <StorageErrorBanner
                            isReadFailure={hasStorageReadFailure}
                            isPlanilhaConectada={Boolean(spreadsheet.fileName)}
                            isSupported={spreadsheet.isSupported}
                            onOpenPlanilhas={openPlanilhas}
                            onDownload={spreadsheet.download}
                        />
                    )}

                    {showAvisoEmpresa && (
                        <AvisoEmpresaPadrao
                            name={configuracoes.company.name}
                            onEditar={() => nav.navigate('configuracoes')}
                        />
                    )}

                    {showBackupBanner && (
                        <AvisoBackup
                            total={clientes.length}
                            isSupported={spreadsheet.isSupported}
                            rememberedFileName={spreadsheet.rememberedFileName}
                            onReconnect={spreadsheet.reconnect}
                            onOpenPlanilhas={openPlanilhas}
                            onDownload={spreadsheet.download}
                            onDismiss={() => setIsBackupBannerDismissed(true)}
                        />
                    )}

                    {nav.view !== 'inicio' && <PageHeader {...PAGES[nav.view]} />}

                    {nav.view === 'inicio' && (
                        <InicioPage
                            clientes={clientes}
                            flow={flowSection}
                            onStart={() => startFlow()}
                            onOpenCliente={openCliente}
                            onSeeAllActivity={() => nav.openClientes('Todos')}
                            onOpenPendentes={() => nav.openClientes('Pendente')}
                            onStartFila={() => filaContatos.start('pending')}
                            onStartFilaRetornos={() => filaContatos.start('followUp')}
                            onOpenRetornos={() => nav.openClientes('Aguardando resposta')}
                            onOpenLigacoes={() => nav.openClientes('Para ligar')}
                        />
                    )}

                    {nav.view === 'clientes' && (
                        <AcoesClientesContext.Provider value={acoesClientes}>
                            <ClientesPage
                                key={nav.sinalFiltroClientes}
                                clientes={clientes}
                                query={nav.query}
                                filter={nav.filtroClientes}
                                selectedId={nav.clienteSelecionadoId}
                                onFilterChange={nav.setFiltroClientes}
                                onClearQuery={nav.clearQuery}
                                onSelect={nav.selectCliente}
                                onNovoCliente={() => startFlow()}
                                onExportForwarded={exportForwarded}
                                onExportSelected={(selected) => void downloadPlanilha(selected)}
                            />
                        </AcoesClientesContext.Provider>
                    )}

                    <Suspense fallback={<p role="status">Carregando…</p>}>
                        {nav.view === 'planilhas' && (
                            <PlanilhasPage
                                clientes={clientes}
                                logs={importHistory.logs}
                                syncPanel={
                                    <PainelPlanilha
                                        isSupported={spreadsheet.isSupported}
                                        fileName={spreadsheet.fileName}
                                        rememberedFileName={spreadsheet.rememberedFileName}
                                        status={spreadsheet.status}
                                        total={clientes.length}
                                        onConnectNew={spreadsheet.connectNew}
                                        onConnectExisting={spreadsheet.connectExisting}
                                        onReconnect={spreadsheet.reconnect}
                                        onDisconnect={spreadsheet.disconnect}
                                        onRetry={spreadsheet.retry}
                                        onDownload={spreadsheet.download}
                                    />
                                }
                                onImport={handleImportacao}
                                onExport={spreadsheet.download}
                                onExportForwarded={exportForwarded}
                                onDownloadTemplate={() => void downloadTemplate()}
                            />
                        )}

                        {nav.view === 'relatorios' && (
                            <RelatoriosPage clientes={clientes} onOpenCliente={openCliente} />
                        )}

                        {nav.view === 'configuracoes' && (
                            <ConfiguracoesPage
                                privacyPanel={
                                    <PainelDados
                                        total={clientes.length}
                                        onClear={handleClearData}
                                        onBackup={spreadsheet.download}
                                    />
                                }
                            />
                        )}
                    </Suspense>
                </Main>
            </div>

            {clienteExcluido && (
                <UndoToast
                    key={clienteExcluido.id}
                    message={`${clienteExcluido.name} foi excluído.`}
                    onUndo={() => {
                        cadastro.restoreCliente(clienteExcluido);
                        undo.closeDeleted();
                    }}
                    onClose={undo.closeDeleted}
                />
            )}

            <DialogoBoasVindas />

            {registered && (
                <UndoToast
                    key={registered.id}
                    message={`Contato registrado: ${registered.attempt.name} · ${registered.attempt.status}.`}
                    onUndo={() => {
                        cadastro.undoAttempt(registered.attempt, registered.previous);
                        undo.closeRegistered();
                    }}
                    onClose={undo.closeRegistered}
                />
            )}
        </Shell>
    );
};

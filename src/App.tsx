import { useTarefasLocais } from './hooks/useTarefasLocais';
import { ErrorBoundary } from 'react-error-boundary';
import { ErrorFallback } from './components/layout/ErrorFallback';
import { CommandPalette } from './components/layout/CommandPalette';
import { useKeyDown } from './hooks/useKeyDown';
import { Modal } from './components/ui/Modal';
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { FluxoContato } from './components/fluxo/FluxoContato';
import { BarraFila, BarraFilaConcluida } from './components/inicio/BarraFila';
import { AvisoBackup } from './components/layout/AvisoBackup';
import { AvisoDemo } from './components/layout/AvisoDemo';
import { PageHeader } from './components/layout/PageHeader';
import { AvisoEmpresaPadrao } from './components/layout/AvisoEmpresaPadrao';
import { DialogoBoasVindas } from './components/layout/DialogoBoasVindas';
import { ResumoDoDia } from './components/agenda/ResumoDoDia';
import { DialogoLigacao } from './components/agenda/DialogoLigacao';
import { DetalheCliente } from './components/clientes/DetalheCliente';
import { PainelLateral } from './components/ui/PainelLateral';
import { PAGINAS } from './components/layout/navegacao';
import { Sidebar } from './components/layout/Sidebar';
import { StorageErrorBanner } from './components/layout/StorageErrorBanner';
import { Topbar } from './components/layout/Topbar';
import type { FiltroClientes } from './utils/filtrosClientes';
import { InicioPage } from './components/pages/InicioPage';
import { PainelDados } from './components/configuracoes/PainelDados';
import { HistoricoAtividades } from './components/configuracoes/HistoricoAtividades';
import type { AbaConfiguracoes } from './components/pages/ConfiguracoesPage';
import { PainelPlanilha } from './components/planilhas/PainelPlanilha';
import { EsqueletoPagina } from './components/ui/Esqueleto';
import { UndoToast } from './components/ui/UndoToast';
import { AcoesClientesContext, type AcoesClientes } from './context/useAcoesClientes';
import { useConfiguracoes } from './context/useConfiguracoes';
import { useAgora } from './hooks/useAgora';
import { useNavegacao } from './hooks/useNavegacao';
import { useNotificacaoLembretes } from './hooks/useNotificacaoLembretes';
import { useSidebar } from './hooks/useSidebar';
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
import { adiar, agendamentoDoCliente, getAgendadosVencidos } from './utils/agenda';
import { comoContatar } from './utils/planner';
import { hasEmail } from './utils/clientes';
import type { Agendamento } from './types/cliente';
import { Shell, Main, Workspace, PageContent } from './App.styles';

const TarefasPage = lazy(() =>
    import('./components/pages/TarefasPage').then((module) => ({ default: module.TarefasPage })),
);
const EspecialistasPage = lazy(() =>
    import('./components/pages/EspecialistasPage').then((module) => ({ default: module.EspecialistasPage })),
);
const PipelinePage = lazy(() =>
    import('./components/pages/PipelinePage').then((module) => ({ default: module.PipelinePage })),
);
const ClientesPage = lazy(() =>
    import('./components/pages/ClientesPage').then((module) => ({ default: module.ClientesPage })),
);
const RelatoriosPage = lazy(() =>
    import('./components/pages/RelatoriosPage').then((module) => ({ default: module.RelatoriosPage })),
);
const PlanilhasPage = lazy(() =>
    import('./components/pages/PlanilhasPage').then((module) => ({ default: module.PlanilhasPage })),
);
const AgendaPage = lazy(() =>
    import('./components/pages/AgendaPage').then((module) => ({ default: module.AgendaPage })),
);
const ConfiguracoesPage = lazy(() =>
    import('./components/pages/ConfiguracoesPage').then((module) => ({ default: module.ConfiguracoesPage })),
);

const NOTIFICATION_FILTERS: Record<
    Exclude<DestinoAviso, 'planilhas' | 'agenda' | 'especialistas' | 'tarefas'>,
    FiltroClientes
> = {
    'clientes-aguardando': 'Aguardando resposta',
    'clientes-pendentes': 'Pendente',
    'clientes-interessados': 'Interessado',
    'clientes-ligar': 'Para ligar',
    'clientes-depois': 'Pediu para entrar em contato depois',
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
    const sidebar = useSidebar();
    const [paletteOpen, setPaletteOpen] = useState(false);
    useKeyDown((event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            setPaletteOpen((open) => !open);
        }
    });
    const [agendaNoDia, setAgendaNoDia] = useState(0);
    const openAgendaHoje = () => {
        setAgendaNoDia((count) => count + 1);
        nav.navigate('agenda');
    };
    const [fichaNaAgenda, setFichaNaAgenda] = useState<string>();
    const [ligando, setLigando] = useState<Cliente & { phone: string }>();
    const [adiado, setAdiado] = useState<{ cliente: Cliente; anterior?: Agendamento }>();
    const [cadastroAberto, setCadastroAberto] = useState(false);
    const flow = useIniciarContato(() => nav.showView('operacao'));
    const novoCliente = () => {
        setCadastroAberto(true);
    };
    const undo = useUndoToasts();
    const { clienteExcluido, registered } = undo;
    const filaContatos = useFilaContatos(clientes, configuracoes.notifications, flow.openFlow);
    const { queue, finished } = filaContatos;
    const [isBackupBannerDismissed, setIsBackupBannerDismissed] = useState(false);
    const hasStorageFailure = useStorageFailure();
    const hasStorageReadFailure = useStorageReadFailure();

    const agora = useAgora(30_000);
    const sentToday = useMemo(() => countEnviadosHoje(clientes, agora), [clientes, agora]);
    const pendingCount = useMemo(
        () => clientes.filter(({ status }) => status === 'Pendente').length,
        [clientes],
    );
    const agendadosHoje = useMemo(() => getAgendadosVencidos(clientes, agora).length, [clientes, agora]);
    const tarefasLocais = useTarefasLocais();
    const notifications = useMemo(
        () =>
            buildAvisos(
                clientes,
                configuracoes.notifications,
                Boolean(spreadsheet.fileName),
                agora,
                tarefasLocais,
            ),
        [clientes, configuracoes.notifications, spreadsheet.fileName, agora, tarefasLocais],
    );
    useNotificacaoLembretes(clientes, configuracoes.notifications.reminderMinutes, agora, ({ id }) =>
        nav.openClientes('Todos', id),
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
    const [abaConfiguracoes, setAbaConfiguracoes] = useState<{ aba?: AbaConfiguracoes; sinal: number }>({
        sinal: 0,
    });
    const abrirConfiguracoes = (aba: AbaConfiguracoes) => {
        setAbaConfiguracoes(({ sinal }) => ({ aba, sinal: sinal + 1 }));
        nav.navigate('configuracoes');
    };
    const openPlanilhas = () => nav.navigate('planilhas');

    const handleAviso = (target: DestinoAviso) =>
        target === 'tarefas'
            ? nav.navigate('tarefas')
            : target === 'planilhas'
              ? openPlanilhas()
              : target === 'especialistas'
                ? nav.navigate('especialistas')
                : target === 'agenda'
                  ? nav.navigate('agenda')
                  : nav.openClientes(NOTIFICATION_FILTERS[target]);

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

    const handleClearData = async () => {
        spreadsheet.disconnect();
        if (!(await cadastro.clearClientes())) return false;
        importHistory.clearLogs();
        undo.closeDeleted();
        return true;
    };

    const exportForwarded = () => void downloadForwarded(clientes);

    const contatarRetorno = (cliente: Cliente) => {
        const contato = comoContatar(cliente);
        if (contato.kind === 'ligar') setLigando(contato.cliente);
        else startFlow(prefillFromCliente(contato.cliente));
    };

    const acoesClientes: AcoesClientes = {
        contact: (cliente) => startFlow(prefillFromCliente(cliente)),
        edit: cadastro.editCliente,
        setResponse: cadastro.setResponse,
        setResponseMany: (ids, response) => ids.forEach((id) => cadastro.setResponse(id, response)),
        agendarRetorno: (id, agendamento) => void cadastro.agendarRetorno(id, agendamento),
        confirmarRetorno: (id, confirmado) => void cadastro.confirmarRetorno(id, confirmado),
        clientes,
        registerCall: cadastro.registerCall,
        optOut: cadastro.optOut,
        optOutMany: (ids) => ids.forEach((id) => cadastro.optOut(id)),
        optIn: (id) => void cadastro.optIn(id),
        disqualify: cadastro.disqualify,
        remove: (id) => void handleDelete(id),
        merge: (principal, outros) => void cadastro.juntar(principal, outros),
    };

    const fichaAberta = clientes.find(({ id }) => id === fichaNaAgenda);
    const fecharFicha = useCallback(() => setFichaNaAgenda(undefined), []);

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
        <Shell $collapsed={sidebar.collapsed}>
            <a
                className="skip-link"
                href="#conteudo-principal"
                onClick={(event) => {
                    event.preventDefault();
                    document.getElementById('conteudo-principal')?.focus();
                }}
            >
                Ir para o conteúdo principal
            </a>
            {paletteOpen && (
                <CommandPalette
                    clientes={clientes}
                    onNavigate={nav.navigateFromMenu}
                    onClient={openCliente}
                    onNew={novoCliente}
                    onClose={() => setPaletteOpen(false)}
                />
            )}
            <Sidebar
                view={nav.view}
                counts={{ clientes: pendingCount, agenda: agendadosHoje }}
                sentToday={sentToday}
                collapsed={sidebar.collapsed}
                onToggleCollapsed={sidebar.toggleCollapsed}
                isDrawer={sidebar.isDrawer}
                isOpen={sidebar.isOpen}
                onClose={sidebar.close}
                onNavigate={(view) => {
                    sidebar.close();
                    nav.navigateFromMenu(view);
                }}
            />

            {cadastroAberto && (
                <Modal title="Novo cliente" onClose={() => setCadastroAberto(false)}>
                    <FluxoContato
                        findByPhone={cadastro.findByPhone}
                        isOptedOut={cadastro.isOptedOut}
                        findByEmail={cadastro.findByEmail}
                        isEmailOptedOut={cadastro.isEmailOptedOut}
                        onAttempt={handleAttempt}
                        sentToday={sentToday}
                        onFinish={() => setCadastroAberto(false)}
                    />
                </Modal>
            )}
            <Workspace inert={sidebar.isDrawer && sidebar.isOpen}>
                <Topbar
                    now={agora}
                    onOpenCommand={() => setPaletteOpen(true)}
                    onOpenMenu={sidebar.isDrawer ? sidebar.open : undefined}
                    onOpenPerfil={() => abrirConfiguracoes('meus-dados')}
                    query={nav.query}
                    onQueryChange={nav.changeQuery}
                    notifications={notifications}
                    onOpenTarget={handleAviso}
                    onContactRetorno={contatarRetorno}
                    onPostponeRetorno={(cliente) => {
                        const anterior = agendamentoDoCliente(cliente);
                        acoesClientes.agendarRetorno(cliente.id, adiar(anterior, 1));
                        setAdiado({ cliente, anterior });
                    }}
                />

                <Main id="conteudo-principal" tabIndex={-1}>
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

                    {nav.view !== 'agenda' && nav.view !== 'clientes' && (
                        <PageHeader {...PAGINAS[nav.view]} />
                    )}

                    <PageContent key={nav.view}>
                        <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[nav.view]}>
                            {(nav.view === 'inicio' || nav.view === 'operacao') && (
                                <InicioPage
                                    clientes={clientes}
                                    isLoaded={cadastro.isLoaded}
                                    flow={flow.prefill || queue || finished ? flowSection : null}
                                    operacao={nav.view === 'operacao'}
                                    onOpenClientes={() => nav.openClientes('Todos')}
                                    onStart={() => {
                                        nav.openClientes('Todos');
                                        novoCliente();
                                    }}
                                    onOpenCliente={openCliente}
                                    onContact={contatarRetorno}
                                    onOpenInteressados={() => nav.openClientes('Interessado')}
                                    onSeeAllActivity={() => abrirConfiguracoes('atividades')}
                                    onOpenPendentes={() => nav.openClientes('Pendente')}
                                    onStartFila={() => filaContatos.start('pending')}
                                    onStartFilaRetornos={() => filaContatos.start('followUp')}
                                    onOpenRetornos={() => nav.openClientes('Aguardando resposta')}
                                    onOpenLigacoes={() => nav.openClientes('Para ligar')}
                                    onOpenAgenda={() => nav.navigate('agenda')}
                                    onOpenRelatorios={() => nav.navigate('relatorios')}
                                />
                            )}

                            <Suspense fallback={<EsqueletoPagina />}>
                                {nav.view === 'tarefas' && (
                                    <AcoesClientesContext.Provider value={acoesClientes}>
                                        <TarefasPage clientes={clientes} />
                                    </AcoesClientesContext.Provider>
                                )}

                                {nav.view === 'especialistas' && (
                                    <AcoesClientesContext.Provider value={acoesClientes}>
                                        <EspecialistasPage clientes={clientes} />
                                    </AcoesClientesContext.Provider>
                                )}

                                {nav.view === 'pipeline' && (
                                    <AcoesClientesContext.Provider value={acoesClientes}>
                                        <PipelinePage clientes={clientes} />
                                    </AcoesClientesContext.Provider>
                                )}

                                {nav.view === 'clientes' && (
                                    <AcoesClientesContext.Provider value={acoesClientes}>
                                        <ClientesPage
                                            key={nav.sinalFiltroClientes}
                                            clientes={clientes}
                                            isLoaded={cadastro.isLoaded}
                                            query={nav.query}
                                            filter={nav.filtroClientes}
                                            selectedId={nav.clienteSelecionadoId}
                                            onFilterChange={nav.setFiltroClientes}
                                            onClearQuery={nav.clearQuery}
                                            onQueryChange={nav.changeQuery}
                                            onSelect={nav.selectCliente}
                                            onNovoCliente={novoCliente}
                                            onExportForwarded={exportForwarded}
                                            onExportSelected={(selected) => void downloadPlanilha(selected)}
                                        />
                                    </AcoesClientesContext.Provider>
                                )}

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

                                {nav.view === 'agenda' && (
                                    <AgendaPage
                                        key={agendaNoDia}
                                        initialView={agendaNoDia ? 'dia' : 'semana'}
                                        clientes={clientes}
                                        onOpenCliente={setFichaNaAgenda}
                                        onContact={acoesClientes.contact}
                                        onReschedule={acoesClientes.agendarRetorno}
                                        onConfirm={acoesClientes.confirmarRetorno}
                                        onRegisterCall={acoesClientes.registerCall}
                                    />
                                )}

                                {nav.view === 'relatorios' && (
                                    <RelatoriosPage clientes={clientes} onOpenCliente={openCliente} />
                                )}

                                {nav.view === 'configuracoes' && (
                                    <ConfiguracoesPage
                                        key={abaConfiguracoes.sinal}
                                        initialTab={abaConfiguracoes.aba}
                                        activityPanel={
                                            <HistoricoAtividades
                                                clientes={clientes}
                                                onOpenCliente={openCliente}
                                            />
                                        }
                                        privacyPanel={
                                            <PainelDados
                                                isReady={cadastro.isLoaded && !hasStorageReadFailure}
                                                clientes={clientes}
                                                onClear={handleClearData}
                                                onBackup={spreadsheet.download}
                                            />
                                        }
                                    />
                                )}
                            </Suspense>
                        </ErrorBoundary>
                    </PageContent>
                </Main>
            </Workspace>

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

            {adiado && (
                <UndoToast
                    key={`${adiado.cliente.id}-${adiado.anterior?.date}`}
                    message={`Retorno de ${adiado.cliente.name} adiado para amanhã.`}
                    onUndo={() => {
                        acoesClientes.agendarRetorno(adiado.cliente.id, adiado.anterior);
                        setAdiado(undefined);
                    }}
                    onClose={() => setAdiado(undefined)}
                />
            )}

            {nav.view === 'agenda' && fichaAberta && (
                <PainelLateral label={`Ficha de ${fichaAberta.name}`} onClose={fecharFicha}>
                    <AcoesClientesContext.Provider value={acoesClientes}>
                        <DetalheCliente
                            key={`${fichaAberta.id}-${fichaAberta.updatedAt}`}
                            cliente={fichaAberta}
                            isPhoneTaken={(phone, exceptId) =>
                                clientes.some((cliente) => cliente.phone === phone && cliente.id !== exceptId)
                            }
                            isEmailTaken={(email, exceptId) =>
                                clientes.some(
                                    (cliente) => hasEmail(cliente, email) && cliente.id !== exceptId,
                                )
                            }
                            onClose={fecharFicha}
                        />
                    </AcoesClientesContext.Provider>
                </PainelLateral>
            )}

            {ligando && (
                <DialogoLigacao
                    cliente={ligando}
                    onRegister={(resultado) => cadastro.registerCall(ligando.id, resultado)}
                    onReschedule={(agendamento) => acoesClientes.agendarRetorno(ligando.id, agendamento)}
                    onOpenCliente={() => {
                        setLigando(undefined);
                        openCliente(ligando.id);
                    }}
                    onClose={() => setLigando(undefined)}
                />
            )}

            <DialogoBoasVindas />
            <ResumoDoDia clientes={clientes} isLoaded={cadastro.isLoaded} onOpenAgenda={openAgendaHoje} />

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

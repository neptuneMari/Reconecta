import { UserPlus } from 'lucide-react';
import { Button } from './components/ui/Button';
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
import { ClientesPage } from './components/pages/ClientesPage';
import type { FiltroClientes } from './utils/filtrosClientes';
import { InicioPage } from './components/pages/InicioPage';
import { PainelDados } from './components/configuracoes/PainelDados';
import { PainelPlanilha } from './components/planilhas/PainelPlanilha';
import { UndoToast } from './components/ui/UndoToast';
import { AcoesClientesContext, type AcoesClientes } from './context/useAcoesClientes';
import { useConfiguracoes } from './context/useConfiguracoes';
import { useNavegacao } from './hooks/useNavegacao';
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
import { Shell, Main } from './App.styles';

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

const NOTIFICATION_FILTERS: Record<Exclude<DestinoAviso, 'planilhas' | 'agenda'>, FiltroClientes> = {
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
    const sidebar = useSidebar();
    // Muda a cada "Ver o dia na agenda" do resumo da manhã: a agenda abre de novo, já no dia de hoje.
    const [agendaNoDia, setAgendaNoDia] = useState(0);
    const openAgendaHoje = () => {
        setAgendaNoDia((count) => count + 1);
        nav.navigate('agenda');
    };
    const [fichaNaAgenda, setFichaNaAgenda] = useState<string>();
    const [ligando, setLigando] = useState<Cliente & { phone: string }>();
    const [adiado, setAdiado] = useState<{ cliente: Cliente; anterior?: Agendamento }>();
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
    const agendadosHoje = useMemo(() => getAgendadosVencidos(clientes).length, [clientes]);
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
        target === 'planilhas'
            ? openPlanilhas()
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
        agendarRetorno: (id, agendamento) => void cadastro.agendarRetorno(id, agendamento),
        clientes,
        registerCall: cadastro.registerCall,
        optOut: cadastro.optOut,
        optOutMany: (ids) => ids.forEach((id) => cadastro.optOut(id)),
        disqualify: cadastro.disqualify,
        remove: (id) => void handleDelete(id),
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

            <div>
                <Topbar
                    onOpenMenu={sidebar.isDrawer ? sidebar.open : undefined}
                    query={nav.query}
                    onQueryChange={nav.changeQuery}
                    notifications={notifications}
                    onOpenTarget={handleAviso}
                    onContactRetorno={(cliente) => {
                        const contato = comoContatar(cliente);
                        if (contato.kind === 'ligar') setLigando(contato.cliente);
                        else acoesClientes.contact(contato.cliente);
                    }}
                    onPostponeRetorno={(cliente) => {
                        const anterior = agendamentoDoCliente(cliente);
                        acoesClientes.agendarRetorno(cliente.id, adiar(anterior, 1));
                        setAdiado({ cliente, anterior });
                    }}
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

                    {nav.view !== 'inicio' && (
                        <PageHeader
                            {...PAGINAS[nav.view]}
                            actions={
                                nav.view === 'clientes' && (
                                    <Button onClick={() => startFlow()}>
                                        <UserPlus size={18} aria-hidden="true" />
                                        Novo cliente
                                    </Button>
                                )
                            }
                        />
                    )}

                    {nav.view === 'inicio' && (
                        <InicioPage
                            clientes={clientes}
                            isLoaded={cadastro.isLoaded}
                            flow={flowSection}
                            onStart={() => startFlow()}
                            onOpenCliente={openCliente}
                            onSeeAllActivity={() => nav.openClientes('Todos')}
                            onOpenPendentes={() => nav.openClientes('Pendente')}
                            onStartFila={() => filaContatos.start('pending')}
                            onStartFilaRetornos={() => filaContatos.start('followUp')}
                            onOpenRetornos={() => nav.openClientes('Aguardando resposta')}
                            onOpenLigacoes={() => nav.openClientes('Para ligar')}
                            onOpenAgenda={() => nav.navigate('agenda')}
                            onOpenRelatorios={() => nav.navigate('relatorios')}
                        />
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

                        {nav.view === 'agenda' && (
                            <AgendaPage
                                key={agendaNoDia}
                                initialView={agendaNoDia ? 'dia' : 'mes'}
                                clientes={clientes}
                                onOpenCliente={setFichaNaAgenda}
                                onContact={acoesClientes.contact}
                                onReschedule={acoesClientes.agendarRetorno}
                                onRegisterCall={acoesClientes.registerCall}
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

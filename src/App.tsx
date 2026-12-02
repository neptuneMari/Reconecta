import { useCallback, useEffect, useMemo, useState } from 'react';
import { ContactFlow } from './components/flow/ContactFlow';
import { DataPanel } from './components/settings/DataPanel';
import { QueueBar, QueueFinishedBar } from './components/dashboard/QueueBar';
import type { QuickAction } from './components/dashboard/QuickActions';
import { BarChart3, FileSpreadsheet, Settings, Users, type LucideIcon } from 'lucide-react';
import { BackupBanner } from './components/layout/BackupBanner';
import { PageHeader } from './components/layout/PageHeader';
import { Sidebar, type AppView } from './components/layout/Sidebar';
import { StorageErrorBanner } from './components/layout/StorageErrorBanner';
import { Topbar } from './components/layout/Topbar';
import { ClientsPage, type ClientsFilter } from './components/pages/ClientsPage';
import { HomePage } from './components/pages/HomePage';
import { ReportsPage } from './components/pages/ReportsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { SpreadsheetsPage } from './components/pages/SpreadsheetsPage';
import { SpreadsheetPanel } from './components/spreadsheets/SpreadsheetPanel';
import { UndoToast } from './components/ui/UndoToast';
import { useSettings } from './context/useSettings';
import { useContactQueue } from './hooks/useContactQueue';
import { useContactRecords } from './hooks/useContactRecords';
import type { FlowPrefill } from './hooks/useContactFlow';
import { useImportHistory } from './hooks/useImportHistory';
import { useSpreadsheet } from './hooks/useSpreadsheet';
import {
    countIssues,
    downloadForwarded,
    downloadSpreadsheet,
    downloadTemplate,
    type ImportPreview,
} from './services/spreadsheet';
import { useStorageFailure, useStorageReadFailure } from './services/storageHealth';
import type { ContactAttempt, ContactRecord } from './types/contact';
import { buildNotifications, type NotificationTarget } from './utils/notifications';
import { countSentToday } from './utils/sending';
import { Shell, Main } from './App.styles';

const PAGES: Record<Exclude<AppView, 'inicio'>, { title: string; description: string; icon: LucideIcon }> = {
    clientes: {
        title: 'Clientes',
        description: 'Acompanhe cada contato, a resposta recebida e quem já foi para o especialista.',
        icon: Users,
    },
    planilhas: {
        title: 'Planilhas',
        description: 'Importe listas, mantenha o Excel sincronizado e exporte os encaminhados.',
        icon: FileSpreadsheet,
    },
    relatorios: {
        title: 'Relatórios',
        description: 'Veja a evolução dos contatos, os canais usados e quem ainda não respondeu.',
        icon: BarChart3,
    },
    configuracoes: {
        title: 'Configurações',
        description: 'Ajuste mensagens, proposta, avisos e dados da empresa.',
        icon: Settings,
    },
};

const QUICK_ACTION_VIEWS: Record<Exclude<QuickAction, 'cadastrar'>, AppView> = {
    importar: 'planilhas',
    relatorios: 'relatorios',
    configuracoes: 'configuracoes',
};
const NOTIFICATION_FILTERS: Record<Exclude<NotificationTarget, 'planilhas'>, ClientsFilter> = {
    'clientes-aguardando': 'Aguardando resposta',
    'clientes-pendentes': 'Pendente',
    'clientes-interessados': 'Interessado',
};

interface RegisteredAttempt {
    id: number;
    attempt: ContactAttempt;
    previous?: ContactRecord;
}

export const App = () => {
    const clients = useContactRecords();
    const { records } = clients;
    const spreadsheet = useSpreadsheet({
        records,
        isReady: clients.isLoaded,
        onImport: clients.mergeRecords,
    });
    const importHistory = useImportHistory();
    const { settings } = useSettings();

    const [view, setView] = useState<AppView>('inicio');
    const [query, setQuery] = useState('');
    const [clientsFilter, setClientsFilter] = useState<ClientsFilter>('Todos');
    const [clientsFilterSignal, setClientsFilterSignal] = useState(0);
    const [selectedClientId, setSelectedClientId] = useState<string>();
    const [prefill, setPrefill] = useState<FlowPrefill>();
    const [flowKey, setFlowKey] = useState(0);
    const [deletedClient, setDeletedClient] = useState<ContactRecord | null>(null);
    const [registered, setRegistered] = useState<RegisteredAttempt | null>(null);
    const [isBackupBannerDismissed, setIsBackupBannerDismissed] = useState(false);

    const sentToday = useMemo(() => countSentToday(records), [records]);
    const pendingCount = useMemo(
        () => records.filter(({ status }) => status === 'Pendente').length,
        [records],
    );

    const notifications = useMemo(
        () => buildNotifications(records, settings.notifications, Boolean(spreadsheet.fileName)),
        [records, settings.notifications, spreadsheet.fileName],
    );

    useEffect(() => {
        if (flowKey === 0) return;
        const frame = requestAnimationFrame(() => {
            const card = document.getElementById('cadastro');
            card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            card?.querySelector('input')?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [flowKey]);

    const navigate = (next: AppView) => {
        setView(next);
        window.scrollTo({ top: 0 });
    };

    const openFlow = (data?: FlowPrefill) => {
        setPrefill(data);
        setFlowKey((key) => key + 1);
        setView('inicio');
    };

    const contactQueue = useContactQueue(records, settings.notifications, openFlow);
    const { queue, finished } = contactQueue;

    const startFlow = (data?: FlowPrefill) => {
        contactQueue.stop();
        openFlow(data);
    };

    const openClients = (filter: ClientsFilter, clientId?: string) => {
        setClientsFilter(filter);
        setClientsFilterSignal((signal) => signal + 1);
        setSelectedClientId(clientId);
        setQuery('');
        navigate('clientes');
    };

    const handleQueryChange = (value: string) => {
        setQuery(value);
        if (value.trim() && view !== 'clientes') {
            setClientsFilter('Todos');
            navigate('clientes');
        }
    };

    const handleQuickAction = (action: QuickAction) =>
        action === 'cadastrar' ? startFlow() : navigate(QUICK_ACTION_VIEWS[action]);

    const handleNotification = (target: NotificationTarget) =>
        target === 'planilhas' ? navigate('planilhas') : openClients(NOTIFICATION_FILTERS[target]);

    const handleImport = ({ valid, fileName, totalRows, issues }: ImportPreview) => {
        clients.importClients(valid, fileName);
        importHistory.addLog({ fileName, totalRows, imported: valid.length, ...countIssues(issues) });
    };

    const handleDelete = async (id: string) => {
        const record = records.find((item) => item.id === id);
        const isDeleted = await clients.deleteClient(id);
        if (!isDeleted) return;

        setRegistered(null);
        setDeletedClient(record ?? null);
    };

    const closeUndo = useCallback(() => setDeletedClient(null), []);

    const handleAttempt = async (attempt: ContactAttempt, previous?: ContactRecord) => {
        const isSaved = await clients.registerAttempt(attempt);
        if (!isSaved) return;

        setDeletedClient(null);
        setRegistered({ id: Date.now(), attempt, previous });
    };

    const closeRegistered = useCallback(() => setRegistered(null), []);

    const hasStorageFailure = useStorageFailure();
    const hasStorageReadFailure = useStorageReadFailure();

    const showBackupBanner =
        !hasStorageFailure &&
        records.length > 0 &&
        !spreadsheet.fileName &&
        settings.notifications.spreadsheetEnabled &&
        !isBackupBannerDismissed &&
        view !== 'planilhas';

    const handleClearData = () => {
        spreadsheet.disconnect();
        clients.clearRecords();
        importHistory.clearLogs();
        setDeletedClient(null);
    };

    const spreadsheetPanel = (
        <SpreadsheetPanel
            isSupported={spreadsheet.isSupported}
            fileName={spreadsheet.fileName}
            rememberedFileName={spreadsheet.rememberedFileName}
            status={spreadsheet.status}
            total={records.length}
            onConnectNew={spreadsheet.connectNew}
            onConnectExisting={spreadsheet.connectExisting}
            onReconnect={spreadsheet.reconnect}
            onDisconnect={spreadsheet.disconnect}
            onRetry={spreadsheet.retry}
            onDownload={spreadsheet.download}
        />
    );

    return (
        <Shell>
            <Sidebar
                view={view}
                counts={{ clientes: pendingCount }}
                sentToday={sentToday}
                onNavigate={(next) => {
                    if (next === 'clientes' && view !== 'clientes') {
                        setClientsFilter('Todos');
                        setClientsFilterSignal((signal) => signal + 1);
                        setSelectedClientId(undefined);
                    }
                    navigate(next);
                }}
            />

            <div>
                <Topbar
                    query={query}
                    onQueryChange={handleQueryChange}
                    notifications={notifications}
                    onOpenTarget={handleNotification}
                />

                <Main>
                    {hasStorageFailure && (
                        <StorageErrorBanner
                            isReadFailure={hasStorageReadFailure}
                            isSpreadsheetConnected={Boolean(spreadsheet.fileName)}
                            isSupported={spreadsheet.isSupported}
                            onOpenSpreadsheets={() => navigate('planilhas')}
                            onDownload={spreadsheet.download}
                        />
                    )}

                    {showBackupBanner && (
                        <BackupBanner
                            total={records.length}
                            isSupported={spreadsheet.isSupported}
                            rememberedFileName={spreadsheet.rememberedFileName}
                            onReconnect={spreadsheet.reconnect}
                            onOpenSpreadsheets={() => navigate('planilhas')}
                            onDownload={spreadsheet.download}
                            onDismiss={() => setIsBackupBannerDismissed(true)}
                        />
                    )}

                    {view !== 'inicio' && <PageHeader {...PAGES[view]} />}

                    {view === 'inicio' && (
                        <HomePage
                            records={records}
                            flow={
                                <>
                                    {queue && (
                                        <QueueBar
                                            kind={queue.kind}
                                            position={contactQueue.position}
                                            total={contactQueue.total}
                                            name={contactQueue.current?.name ?? prefill?.name ?? ''}
                                            onSkip={contactQueue.advance}
                                            onExit={() => startFlow()}
                                        />
                                    )}
                                    {finished && (
                                        <QueueFinishedBar
                                            kind={finished.kind}
                                            count={finished.count}
                                            onClose={contactQueue.closeFinished}
                                        />
                                    )}
                                    <ContactFlow
                                        key={flowKey}
                                        prefill={prefill}
                                        findByPhone={clients.findByPhone}
                                        isOptedOut={clients.isOptedOut}
                                        findByEmail={clients.findByEmail}
                                        isEmailOptedOut={clients.isEmailOptedOut}
                                        onAttempt={handleAttempt}
                                        sentToday={sentToday}
                                        onFinish={() =>
                                            queue ? contactQueue.advance() : setPrefill(undefined)
                                        }
                                    />
                                </>
                            }
                            onStart={() => startFlow()}
                            onQuickAction={handleQuickAction}
                            onOpenClient={(id) => openClients('Todos', id)}
                            onSeeAllActivity={() => openClients('Todos')}
                            onOpenPending={() => openClients('Pendente')}
                            onStartQueue={() => contactQueue.start('pending')}
                            onStartFollowUpQueue={() => contactQueue.start('followUp')}
                            onOpenFollowUps={() => openClients('Aguardando resposta')}
                        />
                    )}

                    {view === 'clientes' && (
                        <ClientsPage
                            key={clientsFilterSignal}
                            records={records}
                            query={query}
                            filter={clientsFilter}
                            selectedId={selectedClientId}
                            onFilterChange={setClientsFilter}
                            onClearQuery={() => setQuery('')}
                            onSelect={setSelectedClientId}
                            onNewClient={() => startFlow()}
                            onExportForwarded={() => void downloadForwarded(records)}
                            onExportSelected={(selected) => void downloadSpreadsheet(selected)}
                            onSetResponseMany={(ids, response) =>
                                ids.forEach((id) => clients.setResponse(id, response))
                            }
                            onOptOutMany={(ids) => ids.forEach((id) => clients.optOut(id))}
                            onContact={({ name, phone, email, preferredChannel }: ContactRecord) =>
                                startFlow({
                                    name,
                                    phone,
                                    email,
                                    preferredChannel:
                                        preferredChannel === 'E-mail' || preferredChannel === 'WhatsApp'
                                            ? preferredChannel
                                            : undefined,
                                })
                            }
                            onEdit={clients.editClient}
                            onSetResponse={clients.setResponse}
                            onOptOut={clients.optOut}
                            onDelete={handleDelete}
                        />
                    )}

                    {view === 'planilhas' && (
                        <SpreadsheetsPage
                            records={records}
                            logs={importHistory.logs}
                            syncPanel={spreadsheetPanel}
                            onImport={handleImport}
                            onExport={spreadsheet.download}
                            onExportForwarded={() => void downloadForwarded(records)}
                            onDownloadTemplate={() => void downloadTemplate()}
                        />
                    )}

                    {view === 'relatorios' && (
                        <ReportsPage records={records} onOpenClient={(id) => openClients('Todos', id)} />
                    )}

                    {view === 'configuracoes' && (
                        <SettingsPage
                            privacyPanel={
                                <DataPanel
                                    total={records.length}
                                    onClear={handleClearData}
                                    onBackup={spreadsheet.download}
                                />
                            }
                        />
                    )}
                </Main>
            </div>

            {deletedClient && (
                <UndoToast
                    key={deletedClient.id}
                    message={`${deletedClient.name} foi excluído.`}
                    onUndo={() => {
                        clients.restoreClient(deletedClient);
                        closeUndo();
                    }}
                    onClose={closeUndo}
                />
            )}

            {registered && (
                <UndoToast
                    key={registered.id}
                    message={`Contato registrado: ${registered.attempt.name} · ${registered.attempt.status}.`}
                    onUndo={() => {
                        clients.undoAttempt(registered.attempt, registered.previous);
                        closeRegistered();
                    }}
                    onClose={closeRegistered}
                />
            )}
        </Shell>
    );
};

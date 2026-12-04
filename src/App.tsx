import { useMemo, useState } from 'react';
import { ContactFlow } from './components/flow/ContactFlow';
import { QueueBar, QueueFinishedBar } from './components/dashboard/QueueBar';
import { BackupBanner } from './components/layout/BackupBanner';
import { PageHeader } from './components/layout/PageHeader';
import { SenderNameDialog } from './components/layout/SenderNameDialog';
import { PAGES } from './components/layout/pages';
import { Sidebar } from './components/layout/Sidebar';
import { StorageErrorBanner } from './components/layout/StorageErrorBanner';
import { Topbar } from './components/layout/Topbar';
import { ClientsPage } from './components/pages/ClientsPage';
import type { ClientsFilter } from './utils/clientFilters';
import { HomePage } from './components/pages/HomePage';
import { ReportsPage } from './components/pages/ReportsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { SpreadsheetsPage } from './components/pages/SpreadsheetsPage';
import { DataPanel } from './components/settings/DataPanel';
import { SpreadsheetPanel } from './components/spreadsheets/SpreadsheetPanel';
import { UndoToast } from './components/ui/UndoToast';
import { useSettings } from './context/useSettings';
import { useAppNavigation } from './hooks/useAppNavigation';
import { prefillFromRecord, type FlowPrefill } from './hooks/useContactFlow';
import { useContactQueue } from './hooks/useContactQueue';
import { useContactRecords } from './hooks/useContactRecords';
import { useFlowLauncher } from './hooks/useFlowLauncher';
import { useImportHistory } from './hooks/useImportHistory';
import { useSpreadsheet } from './hooks/useSpreadsheet';
import { useUndoToasts } from './hooks/useUndoToasts';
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

const NOTIFICATION_FILTERS: Record<Exclude<NotificationTarget, 'planilhas'>, ClientsFilter> = {
    'clientes-aguardando': 'Aguardando resposta',
    'clientes-pendentes': 'Pendente',
    'clientes-interessados': 'Interessado',
};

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
    const nav = useAppNavigation();
    const flow = useFlowLauncher(() => nav.showView('inicio'));
    const undo = useUndoToasts();
    const { deletedClient, registered } = undo;
    const contactQueue = useContactQueue(records, settings.notifications, flow.openFlow);
    const { queue, finished } = contactQueue;
    const [isBackupBannerDismissed, setIsBackupBannerDismissed] = useState(false);
    const hasStorageFailure = useStorageFailure();
    const hasStorageReadFailure = useStorageReadFailure();

    const sentToday = useMemo(() => countSentToday(records), [records]);
    const pendingCount = useMemo(
        () => records.filter(({ status }) => status === 'Pendente').length,
        [records],
    );
    const notifications = useMemo(
        () => buildNotifications(records, settings.notifications, Boolean(spreadsheet.fileName)),
        [records, settings.notifications, spreadsheet.fileName],
    );

    const showBackupBanner =
        !hasStorageFailure &&
        records.length > 0 &&
        !spreadsheet.fileName &&
        settings.notifications.spreadsheetEnabled &&
        !isBackupBannerDismissed &&
        nav.view !== 'planilhas';

    const startFlow = (data?: FlowPrefill) => {
        contactQueue.stop();
        flow.openFlow(data);
    };

    const openClient = (id: string) => nav.openClients('Todos', id);
    const openSpreadsheets = () => nav.navigate('planilhas');

    const handleNotification = (target: NotificationTarget) =>
        target === 'planilhas' ? openSpreadsheets() : nav.openClients(NOTIFICATION_FILTERS[target]);

    const handleImport = ({ valid, fileName, totalRows, issues }: ImportPreview) => {
        clients.importClients(valid, fileName);
        importHistory.addLog({ fileName, totalRows, imported: valid.length, ...countIssues(issues) });
    };

    const handleDelete = async (id: string) => {
        const record = records.find((item) => item.id === id);
        const isDeleted = await clients.deleteClient(id);
        if (isDeleted) undo.showDeleted(record ?? null);
    };

    const handleAttempt = async (attempt: ContactAttempt, previous?: ContactRecord) => {
        const isSaved = await clients.registerAttempt(attempt);
        if (isSaved) undo.showRegistered(attempt, previous);
    };

    const handleClearData = () => {
        spreadsheet.disconnect();
        clients.clearRecords();
        importHistory.clearLogs();
        undo.closeDeleted();
    };

    const exportForwarded = () => void downloadForwarded(records);

    const flowSection = (
        <>
            {queue && (
                <QueueBar
                    kind={queue.kind}
                    position={contactQueue.position}
                    total={contactQueue.total}
                    name={contactQueue.current?.name ?? flow.prefill?.name ?? ''}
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
                key={flow.flowKey}
                prefill={flow.prefill}
                findByPhone={clients.findByPhone}
                isOptedOut={clients.isOptedOut}
                findByEmail={clients.findByEmail}
                isEmailOptedOut={clients.isEmailOptedOut}
                onAttempt={handleAttempt}
                sentToday={sentToday}
                onFinish={() => (queue ? contactQueue.advance() : flow.clearPrefill())}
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
                    onOpenTarget={handleNotification}
                />

                <Main>
                    {hasStorageFailure && (
                        <StorageErrorBanner
                            isReadFailure={hasStorageReadFailure}
                            isSpreadsheetConnected={Boolean(spreadsheet.fileName)}
                            isSupported={spreadsheet.isSupported}
                            onOpenSpreadsheets={openSpreadsheets}
                            onDownload={spreadsheet.download}
                        />
                    )}

                    {showBackupBanner && (
                        <BackupBanner
                            total={records.length}
                            isSupported={spreadsheet.isSupported}
                            rememberedFileName={spreadsheet.rememberedFileName}
                            onReconnect={spreadsheet.reconnect}
                            onOpenSpreadsheets={openSpreadsheets}
                            onDownload={spreadsheet.download}
                            onDismiss={() => setIsBackupBannerDismissed(true)}
                        />
                    )}

                    {nav.view !== 'inicio' && <PageHeader {...PAGES[nav.view]} />}

                    {nav.view === 'inicio' && (
                        <HomePage
                            records={records}
                            flow={flowSection}
                            onStart={() => startFlow()}
                            onOpenClient={openClient}
                            onSeeAllActivity={() => nav.openClients('Todos')}
                            onOpenPending={() => nav.openClients('Pendente')}
                            onStartQueue={() => contactQueue.start('pending')}
                            onStartFollowUpQueue={() => contactQueue.start('followUp')}
                            onOpenFollowUps={() => nav.openClients('Aguardando resposta')}
                        />
                    )}

                    {nav.view === 'clientes' && (
                        <ClientsPage
                            key={nav.clientsFilterSignal}
                            records={records}
                            query={nav.query}
                            filter={nav.clientsFilter}
                            selectedId={nav.selectedClientId}
                            onFilterChange={nav.setClientsFilter}
                            onClearQuery={nav.clearQuery}
                            onSelect={nav.selectClient}
                            onNewClient={() => startFlow()}
                            onExportForwarded={exportForwarded}
                            onExportSelected={(selected) => void downloadSpreadsheet(selected)}
                            onSetResponseMany={(ids, response) =>
                                ids.forEach((id) => clients.setResponse(id, response))
                            }
                            onOptOutMany={(ids) => ids.forEach((id) => clients.optOut(id))}
                            onContact={(record) => startFlow(prefillFromRecord(record))}
                            onEdit={clients.editClient}
                            onSetResponse={clients.setResponse}
                            onOptOut={clients.optOut}
                            onDelete={handleDelete}
                        />
                    )}

                    {nav.view === 'planilhas' && (
                        <SpreadsheetsPage
                            records={records}
                            logs={importHistory.logs}
                            syncPanel={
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
                            }
                            onImport={handleImport}
                            onExport={spreadsheet.download}
                            onExportForwarded={exportForwarded}
                            onDownloadTemplate={() => void downloadTemplate()}
                        />
                    )}

                    {nav.view === 'relatorios' && <ReportsPage records={records} onOpenClient={openClient} />}

                    {nav.view === 'configuracoes' && (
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
                        undo.closeDeleted();
                    }}
                    onClose={undo.closeDeleted}
                />
            )}

            <SenderNameDialog />

            {registered && (
                <UndoToast
                    key={registered.id}
                    message={`Contato registrado: ${registered.attempt.name} · ${registered.attempt.status}.`}
                    onUndo={() => {
                        clients.undoAttempt(registered.attempt, registered.previous);
                        undo.closeRegistered();
                    }}
                    onClose={undo.closeRegistered}
                />
            )}
        </Shell>
    );
};

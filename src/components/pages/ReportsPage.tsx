import { useState } from 'react';
import { Clock3, MessageSquareReply, PieChart, Send, TrendingUp, Users } from 'lucide-react';
import { CLIENT_RESPONSES, type ContactRecord } from '../../types/contact';
import { formatRelativeTime } from '../../utils/format';
import { formatOptionalPhone } from '../../utils/phone';
import {
    describePeriod,
    getPresetRange,
    toInputDate,
    type NotRespondedItem,
    type OperationalInsights,
    type ReportPeriod,
} from '../../utils/reports';
import { Chart } from '../charts/Chart';
import { ModeToggle, type SeriesMode } from '../charts/ModeToggle';
import { ExportCsvButton } from '../reports/ExportCsvButton';
import { PeriodFilter, type CustomRange } from '../reports/PeriodFilter';
import { ReportKpis } from '../reports/ReportKpis';
import { ReportTableCard, type TableColumn } from '../reports/ReportTableCard';
import { Empty } from '../reports/ReportTableCard.styles';
import { useReport } from '../reports/useReport';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Grid, LinkButton, Toolbar, Wide } from './ReportsPage.styles';

interface ReportsPageProps {
    records: ContactRecord[];
    onOpenClient: (id: string) => void;
}

type ChannelRow = OperationalInsights['channels'][number];
type MessageTypeRow = OperationalInsights['messageTypes'][number];
type SpecialistRow = OperationalInsights['specialists'][number];
type ResponsibleRow = OperationalInsights['responsibles'][number];

const MAX_NOT_RESPONDED_ROWS = 20;

const rateColumns = <Row extends { sent: number; responded: number; rate: number }>(): TableColumn<Row>[] => [
    { label: 'Clientes', render: ({ sent }) => sent },
    { label: 'Responderam', render: ({ responded }) => responded },
    { label: 'Taxa', render: ({ rate }) => `${rate}%` },
];

const CHANNEL_COLUMNS: TableColumn<ChannelRow>[] = [
    { label: 'Canal', render: ({ channel }) => channel },
    ...rateColumns<ChannelRow>(),
];

const MESSAGE_TYPE_COLUMNS: TableColumn<MessageTypeRow>[] = [
    { label: 'Tipo', render: ({ name }) => name },
    ...rateColumns<MessageTypeRow>(),
];

const SPECIALIST_COLUMNS: TableColumn<SpecialistRow>[] = [
    { label: 'Especialista', render: ({ name }) => name },
    { label: 'Encaminhados', render: ({ forwarded }) => forwarded },
];

const RESPONSIBLE_COLUMNS: TableColumn<ResponsibleRow>[] = [
    { label: 'Responsável', render: ({ name }) => name },
    { label: 'Clientes com proposta', render: ({ clients }) => clients },
];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const formatHour = (hour?: number) => (hour === undefined ? '—' : `${String(hour).padStart(2, '0')}:00`);

export const ReportsPage = ({ records, onOpenClient }: ReportsPageProps) => {
    const [period, setPeriod] = useState<ReportPeriod>('30d');
    const [mode, setMode] = useState<SeriesMode>('acumulado');
    const [custom, setCustom] = useState<CustomRange>(() => {
        const { start, end } = getPresetRange('30d', records);
        return { start: toInputDate(start), end: toInputDate(end) };
    });

    const { range, summary, previousSummary, insights, notResponded, line, donut, bar } = useReport(
        records,
        period,
        custom,
        mode,
    );
    const label = describePeriod(period, range);
    const { byChannel, byResponse } = summary;
    const hasAnyContact = summary.clientsWithProposal + byChannel.noContact + byChannel.optOut > 0;
    const busiestWeekday = insights.responseWeekdays[0];

    const notRespondedColumns: TableColumn<NotRespondedItem>[] = [
        {
            label: 'Cliente',
            render: ({ record }) => (
                <LinkButton onClick={() => onOpenClient(record.id)}>{record.name}</LinkButton>
            ),
        },
        { label: 'Telefone', render: ({ record }) => formatOptionalPhone(record.phone, 'Sem telefone') },
        { label: 'Canal', render: ({ record }) => record.channel },
        { label: 'Última proposta', render: ({ lastProposalAt }) => formatRelativeTime(lastProposalAt) },
    ];

    return (
        <>
            <Toolbar as="div" role="group" aria-label="Período do relatório">
                <PeriodFilter
                    period={period}
                    custom={custom}
                    onPeriodChange={setPeriod}
                    onCustomChange={setCustom}
                />
                <ExportCsvButton records={records} range={range} />
            </Toolbar>

            <ReportKpis summary={summary} previousSummary={previousSummary} periodLabel={label} />

            <Grid>
                <Wide>
                    <Card aria-labelledby="report-evolution">
                        <CardHeader
                            titleId="report-evolution"
                            title={mode === 'acumulado' ? 'Evolução acumulada' : 'Evolução por dia'}
                            subtitle={capitalize(label)}
                            action={<ModeToggle value={mode} onChange={setMode} />}
                            icon={
                                <IconTile $tone="soft">
                                    <TrendingUp size={22} aria-hidden="true" />
                                </IconTile>
                            }
                        />
                        <Chart
                            option={line}
                            height={300}
                            ariaLabel={`Evolução por dia, ${label}: ${summary.newClients} clientes, ${summary.proposalsSent} propostas.`}
                        />
                    </Card>
                </Wide>

                <Card aria-labelledby="report-channels">
                    <CardHeader
                        titleId="report-channels"
                        title="Canais de contato"
                        subtitle="Clientes por canal no período"
                        icon={
                            <IconTile $tone="soft">
                                <PieChart size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    {hasAnyContact ? (
                        <Chart
                            option={donut}
                            height={280}
                            ariaLabel={`Canais: ${byChannel.whatsapp} por WhatsApp, ${byChannel.email} por e-mail, ${byChannel.noContact} sem contato.`}
                        />
                    ) : (
                        <Empty>Nenhum contato neste período.</Empty>
                    )}
                </Card>

                <Card aria-labelledby="report-funnel">
                    <CardHeader
                        titleId="report-funnel"
                        title="Respostas dos clientes"
                        subtitle={`Taxa de resposta: ${summary.responseRate}%`}
                        icon={
                            <IconTile $tone="soft">
                                <MessageSquareReply size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    <Chart
                        option={bar}
                        height={280}
                        ariaLabel={`Respostas: ${CLIENT_RESPONSES.map((response) => `${response} ${byResponse[response]}`).join(', ')}.`}
                    />
                </Card>

                <ReportTableCard
                    id="report-channel-conversion"
                    title="Conversão por canal"
                    subtitle="Clientes que responderam após receber proposta"
                    icon={MessageSquareReply}
                    emptyMessage="Não há propostas neste período."
                    columns={CHANNEL_COLUMNS}
                    rows={insights.channels}
                    rowKey={({ channel }) => channel}
                />

                <ReportTableCard
                    id="report-message-type"
                    title="Resultados por tipo de mensagem"
                    subtitle="Primeiro contato, retorno e proposta por e-mail"
                    icon={Send}
                    emptyMessage="Não há mensagens enviadas neste período."
                    columns={MESSAGE_TYPE_COLUMNS}
                    rows={insights.messageTypes}
                    rowKey={({ name }) => name}
                />

                <Card aria-labelledby="report-patterns">
                    <CardHeader
                        titleId="report-patterns"
                        title="Padrões de resposta"
                        subtitle="Distribuição das respostas registradas"
                        icon={
                            <IconTile $tone="soft">
                                <Clock3 size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    <p>
                        Dia com mais respostas:{' '}
                        <strong>{busiestWeekday?.responses ? busiestWeekday.name : '—'}</strong>
                    </p>
                    <p>
                        Horário de maior volume: <strong>{formatHour(insights.bestResponseHour)}</strong>
                    </p>
                </Card>

                <ReportTableCard
                    id="report-specialists"
                    title="Encaminhamentos por especialista"
                    subtitle="Encaminhamentos registrados no período"
                    icon={Users}
                    tone="dark"
                    emptyMessage="Nenhum encaminhamento neste período."
                    columns={SPECIALIST_COLUMNS}
                    rows={insights.specialists}
                    rowKey={({ name }) => name}
                />

                <ReportTableCard
                    id="report-responsibles"
                    title="Clientes por responsável"
                    subtitle="Responsáveis atribuídos nos dados de cada cliente"
                    icon={Users}
                    tone="dark"
                    emptyMessage="Não há propostas neste período."
                    columns={RESPONSIBLE_COLUMNS}
                    rows={insights.responsibles}
                    rowKey={({ name }) => name}
                />

                <Wide>
                    <ReportTableCard
                        id="report-pending"
                        title="Clientes que não responderam"
                        subtitle="Do contato mais antigo para o mais recente"
                        icon={Clock3}
                        tone="dark"
                        emptyMessage="Ninguém aguardando resposta neste período."
                        columns={notRespondedColumns}
                        rows={notResponded.slice(0, MAX_NOT_RESPONDED_ROWS)}
                        rowKey={({ record }) => record.id}
                    />
                </Wide>
            </Grid>
        </>
    );
};

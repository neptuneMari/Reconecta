import { useMemo, useState } from 'react';
import {
    CalendarRange,
    Clock3,
    Download,
    MessageSquareReply,
    PieChart,
    Send,
    TrendingUp,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { CLIENT_RESPONSES, type ContactRecord } from '../../types/contact';
import { formatRelativeTime } from '../../utils/format';
import { formatOptionalPhone } from '../../utils/phone';
import {
    buildDailySeries,
    buildSummary,
    getPresetRange,
    parseInputDate,
    PERIOD_LABELS,
    toCumulative,
    toInputDate,
    type DateRange,
    type PeriodPreset,
    buildOperationalInsights,
} from '../../utils/reports';
import { Chart } from '../charts/Chart';
import { buildBarOption, buildDonutOption, buildLineOption } from '../charts/chartOptions';
import { ModeToggle, type SeriesMode } from '../charts/ModeToggle';
import { Table } from '../spreadsheets/ImportCard.styles';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Button } from '../ui/Button';
import {
    Toolbar,
    Chip,
    DateInputs,
    KpiGrid,
    Kpi,
    Grid,
    Wide,
    Scroll,
    LinkButton,
    Empty,
    ExportOptions,
    type KpiTone,
} from './ReportsPage.styles';

interface ReportsPageProps {
    records: ContactRecord[];
    onOpenClient: (id: string) => void;
}

type Period = PeriodPreset | 'personalizado';

const PRESETS: Period[] = ['7d', '30d', '90d', 'mes', 'tudo', 'personalizado'];

const RESPONSE_COLORS = ['#8C909A', '#F28B8E', '#1B6E3C', '#B3261E'];

const periodLabel = (period: Period, range: DateRange): string =>
    period === 'personalizado'
        ? `${range.start.toLocaleDateString('pt-BR')} a ${range.end.toLocaleDateString('pt-BR')}`
        : PERIOD_LABELS[period].toLowerCase();

const REPORT_EXPORT_FIELDS = [
    { id: 'name', label: 'Nome', value: (record: ContactRecord) => record.name },
    { id: 'phone', label: 'Telefone', value: (record: ContactRecord) => record.phone ?? '' },
    { id: 'email', label: 'E-mail', value: (record: ContactRecord) => record.email ?? '' },
    { id: 'channel', label: 'Canal', value: (record: ContactRecord) => record.channel },
    { id: 'status', label: 'Status', value: (record: ContactRecord) => record.status },
    { id: 'response', label: 'Resposta', value: (record: ContactRecord) => record.response ?? '' },
    { id: 'specialist', label: 'Especialista', value: (record: ContactRecord) => record.specialist ?? '' },
    { id: 'responsible', label: 'Responsável', value: (record: ContactRecord) => record.responsible ?? '' },
    { id: 'createdAt', label: 'Cadastro', value: (record: ContactRecord) => record.createdAt },
    {
        id: 'nextFollowUpAt',
        label: 'Próximo retorno',
        value: (record: ContactRecord) => record.nextFollowUpAt ?? '',
    },
] as const;
type ExportField = (typeof REPORT_EXPORT_FIELDS)[number]['id'];

const exportPeriodCsv = (records: ContactRecord[], range: DateRange, selectedFields: ExportField[]) => {
    const fields = REPORT_EXPORT_FIELDS.filter(({ id }) => selectedFields.includes(id));
    const rows = records
        .filter(({ history }) =>
            history.some(({ date }) => new Date(date) >= range.start && new Date(date) <= range.end),
        )
        .map((record) => fields.map(({ value }) => value(record)));
    const csvCell = (value: string) => {
        const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
        return `"${safe.replace(/"/g, '""')}"`;
    };
    const csv = [fields.map(({ label }) => label), ...rows]
        .map((row) => row.map(csvCell).join(';'))
        .join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-clientes-${toInputDate(range.start)}-${toInputDate(range.end)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

export const ReportsPage = ({ records, onOpenClient }: ReportsPageProps) => {
    const [period, setPeriod] = useState<Period>('30d');
    const [mode, setMode] = useState<SeriesMode>('acumulado');
    const [exportFields, setExportFields] = useState<ExportField[]>(() =>
        REPORT_EXPORT_FIELDS.map(({ id }) => id),
    );
    const [custom, setCustom] = useState(() => {
        const range = getPresetRange('30d', records);
        return { start: toInputDate(range.start), end: toInputDate(range.end) };
    });

    const range = useMemo<DateRange>(() => {
        if (period !== 'personalizado') return getPresetRange(period, records);
        const start = parseInputDate(custom.start);
        const end = parseInputDate(custom.end, true);
        return start <= end
            ? { start, end }
            : { start: parseInputDate(custom.end), end: parseInputDate(custom.start, true) };
    }, [period, custom, records]);

    const report = useMemo(() => {
        const summary = buildSummary(records, range);
        const periodLength = range.end.getTime() - range.start.getTime() + 1;
        const previousEnd = new Date(range.start.getTime() - 1);
        const previousStart = new Date(previousEnd.getTime() - periodLength + 1);
        const previousSummary =
            period === 'tudo' ? undefined : buildSummary(records, { start: previousStart, end: previousEnd });
        const series = buildDailySeries(records, range);
        const insights = buildOperationalInsights(records, range);
        const { byChannel, byResponse } = summary;
        const shape = (values: number[]) => (mode === 'acumulado' ? toCumulative(values) : values);

        const notResponded = records
            .filter(
                ({ response, history }) =>
                    response === 'Aguardando resposta' &&
                    history.some(
                        ({ type, date }) =>
                            (type === 'whatsapp' || type === 'email') &&
                            new Date(date) >= range.start &&
                            new Date(date) <= range.end,
                    ),
            )
            .map((record) => ({
                record,
                last: record.history.findLast(({ type }) => type === 'whatsapp' || type === 'email')!.date,
            }))
            .sort((a, b) => a.last.localeCompare(b.last));

        return {
            summary,
            previousSummary,
            insights,
            notResponded,
            line: buildLineOption(series.labels, [
                { name: 'Clientes', data: shape(series.clients), color: '#101114' },
                { name: 'Propostas', data: shape(series.proposals), color: '#D7141A' },
                { name: 'Respostas', data: shape(series.responses), color: '#1B6E3C' },
            ]),
            donut: buildDonutOption(
                [
                    { name: 'WhatsApp', value: byChannel.whatsapp, color: '#D7141A' },
                    { name: 'E-mail', value: byChannel.email, color: '#101114' },
                    { name: 'Sem contato', value: byChannel.noContact, color: '#C9CCD3' },
                    { name: 'Pediu para sair', value: byChannel.optOut, color: '#F28B8E' },
                ].filter(({ value }) => value > 0),
                `${summary.clientsWithProposal}\ncom proposta`,
            ),
            bar: buildBarOption(
                [...CLIENT_RESPONSES],
                CLIENT_RESPONSES.map((response) => byResponse[response]),
                RESPONSE_COLORS,
            ),
        };
    }, [records, range, mode, period]);

    const { summary, previousSummary } = report;
    const label = periodLabel(period, range);
    const changeNote = (current: number, previous?: number) => {
        if (previous === undefined) return undefined;
        const delta = current - previous;
        return `${delta > 0 ? '+' : ''}${delta} vs período anterior`;
    };

    const responseRateDelta = previousSummary
        ? summary.responseRate - previousSummary.responseRate
        : undefined;
    const kpis: { label: string; value: number; icon: LucideIcon; tone: KpiTone; note?: string }[] = [
        {
            label: 'Clientes cadastrados',
            value: summary.newClients,
            icon: Users,
            tone: 'dark',
            note: changeNote(summary.newClients, previousSummary?.newClients),
        },
        {
            label: 'Propostas enviadas',
            value: summary.proposalsSent,
            icon: Send,
            tone: 'red',
            note: changeNote(summary.proposalsSent, previousSummary?.proposalsSent),
        },
        {
            label: 'Responderam',
            value: summary.responded,
            icon: MessageSquareReply,
            tone: 'green',
            note: `${summary.responseRate}% de resposta${
                responseRateDelta !== undefined
                    ? ` · ${responseRateDelta > 0 ? '+' : ''}${responseRateDelta} p.p. vs anterior`
                    : ''
            }`,
        },
        {
            label: 'Não responderam',
            value: summary.notResponded,
            icon: Clock3,
            tone: 'amber',
            note: changeNote(summary.notResponded, previousSummary?.notResponded),
        },
    ];

    return (
        <>
            <Toolbar as="div" role="group" aria-label="Período do relatório">
                <CalendarRange size={20} aria-hidden="true" />
                {PRESETS.map((item) => (
                    <Chip
                        key={item}
                        $active={period === item}
                        aria-pressed={period === item}
                        onClick={() => setPeriod(item)}
                    >
                        {item === 'personalizado' ? 'Personalizado' : PERIOD_LABELS[item]}
                    </Chip>
                ))}
                {period === 'personalizado' && (
                    <DateInputs>
                        <label>
                            De
                            <input
                                type="date"
                                value={custom.start}
                                onChange={({ target }) =>
                                    target.value && setCustom({ ...custom, start: target.value })
                                }
                            />
                        </label>
                        <label>
                            até
                            <input
                                type="date"
                                value={custom.end}
                                onChange={({ target }) =>
                                    target.value && setCustom({ ...custom, end: target.value })
                                }
                            />
                        </label>
                    </DateInputs>
                )}
                <ExportOptions>
                    <summary>Campos do CSV</summary>
                    <div>
                        {REPORT_EXPORT_FIELDS.map(({ id, label }) => (
                            <label key={id}>
                                <input
                                    type="checkbox"
                                    checked={exportFields.includes(id)}
                                    onChange={({ target }) =>
                                        setExportFields((fields) =>
                                            target.checked
                                                ? [...fields, id]
                                                : fields.filter((field) => field !== id),
                                        )
                                    }
                                />
                                {label}
                            </label>
                        ))}
                    </div>
                </ExportOptions>
                <Button
                    $variant="secondary"
                    onClick={() => exportPeriodCsv(records, range, exportFields)}
                    disabled={records.length === 0 || exportFields.length === 0}
                >
                    <Download size={16} aria-hidden="true" />
                    Exportar período (.csv)
                </Button>
            </Toolbar>

            <KpiGrid aria-label={`Indicadores: ${label}`}>
                {kpis.map(({ label: kpiLabel, value, icon: Icon, tone, note }) => (
                    <Kpi key={kpiLabel} $tone={tone}>
                        <i aria-hidden="true">
                            <Icon size={22} />
                        </i>
                        <div>
                            <strong>{value.toLocaleString('pt-BR')}</strong>
                            <span>{kpiLabel}</span>
                            {note && <small>{note}</small>}
                        </div>
                    </Kpi>
                ))}
            </KpiGrid>

            <Grid>
                <Wide>
                    <Card aria-labelledby="report-evolution">
                        <CardHeader
                            titleId="report-evolution"
                            title={mode === 'acumulado' ? 'Evolução acumulada' : 'Evolução por dia'}
                            subtitle={label.charAt(0).toUpperCase() + label.slice(1)}
                            action={<ModeToggle value={mode} onChange={setMode} />}
                            icon={
                                <IconTile $tone="soft">
                                    <TrendingUp size={22} aria-hidden="true" />
                                </IconTile>
                            }
                        />
                        <Chart
                            option={report.line}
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
                    {summary.clientsWithProposal + summary.byChannel.noContact + summary.byChannel.optOut ===
                    0 ? (
                        <Empty>Nenhum contato neste período.</Empty>
                    ) : (
                        <Chart
                            option={report.donut}
                            height={280}
                            ariaLabel={`Canais: ${summary.byChannel.whatsapp} por WhatsApp, ${summary.byChannel.email} por e-mail, ${summary.byChannel.noContact} sem contato.`}
                        />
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
                        option={report.bar}
                        height={280}
                        ariaLabel={`Respostas: ${CLIENT_RESPONSES.map((r) => `${r} ${summary.byResponse[r]}`).join(', ')}.`}
                    />
                </Card>

                <Card aria-labelledby="report-channel-conversion">
                    <CardHeader
                        titleId="report-channel-conversion"
                        title="Conversão por canal"
                        subtitle="Clientes que responderam após receber proposta"
                        icon={
                            <IconTile $tone="soft">
                                <MessageSquareReply size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    {report.insights.channels.length === 0 ? (
                        <Empty>Não há propostas neste período.</Empty>
                    ) : (
                        <Scroll>
                            <Table>
                                <thead>
                                    <tr>
                                        <th scope="col">Canal</th>
                                        <th scope="col">Clientes</th>
                                        <th scope="col">Responderam</th>
                                        <th scope="col">Taxa</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.insights.channels.map(({ channel, sent, responded, rate }) => (
                                        <tr key={channel}>
                                            <td>{channel}</td>
                                            <td>{sent}</td>
                                            <td>{responded}</td>
                                            <td>{rate}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Scroll>
                    )}
                </Card>

                <Card aria-labelledby="report-message-type">
                    <CardHeader
                        titleId="report-message-type"
                        title="Resultados por tipo de mensagem"
                        subtitle="Primeiro contato, retorno e proposta por e-mail"
                        icon={
                            <IconTile $tone="soft">
                                <Send size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    {report.insights.messageTypes.length === 0 ? (
                        <Empty>Não há mensagens enviadas neste período.</Empty>
                    ) : (
                        <Scroll>
                            <Table>
                                <thead>
                                    <tr>
                                        <th scope="col">Tipo</th>
                                        <th scope="col">Clientes</th>
                                        <th scope="col">Responderam</th>
                                        <th scope="col">Taxa</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.insights.messageTypes.map(({ name, sent, responded, rate }) => (
                                        <tr key={name}>
                                            <td>{name}</td>
                                            <td>{sent}</td>
                                            <td>{responded}</td>
                                            <td>{rate}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Scroll>
                    )}
                </Card>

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
                        <strong>
                            {report.insights.responseWeekdays[0]?.responses
                                ? report.insights.responseWeekdays[0].name
                                : '—'}
                        </strong>
                    </p>
                    <p>
                        Horário de maior volume:{' '}
                        <strong>
                            {report.insights.bestResponseHour === undefined
                                ? '—'
                                : `${String(report.insights.bestResponseHour).padStart(2, '0')}:00`}
                        </strong>
                    </p>
                </Card>

                <Card aria-labelledby="report-specialists">
                    <CardHeader
                        titleId="report-specialists"
                        title="Encaminhamentos por especialista"
                        subtitle="Encaminhamentos registrados no período"
                        icon={
                            <IconTile $tone="dark">
                                <Users size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    {report.insights.specialists.length === 0 ? (
                        <Empty>Nenhum encaminhamento neste período.</Empty>
                    ) : (
                        <Scroll>
                            <Table>
                                <thead>
                                    <tr>
                                        <th scope="col">Especialista</th>
                                        <th scope="col">Encaminhados</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.insights.specialists.map(({ name, forwarded }) => (
                                        <tr key={name}>
                                            <td>{name}</td>
                                            <td>{forwarded}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Scroll>
                    )}
                </Card>

                <Card aria-labelledby="report-responsibles">
                    <CardHeader
                        titleId="report-responsibles"
                        title="Clientes por responsável"
                        subtitle="Responsáveis atribuídos nos dados de cada cliente"
                        icon={
                            <IconTile $tone="dark">
                                <Users size={22} aria-hidden="true" />
                            </IconTile>
                        }
                    />
                    {report.insights.responsibles.length === 0 ? (
                        <Empty>Não há propostas neste período.</Empty>
                    ) : (
                        <Scroll>
                            <Table>
                                <thead>
                                    <tr>
                                        <th scope="col">Responsável</th>
                                        <th scope="col">Clientes com proposta</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.insights.responsibles.map(({ name, clients }) => (
                                        <tr key={name}>
                                            <td>{name}</td>
                                            <td>{clients}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Scroll>
                    )}
                </Card>

                <Wide>
                    <Card aria-labelledby="report-pending">
                        <CardHeader
                            titleId="report-pending"
                            title="Clientes que não responderam"
                            subtitle="Do contato mais antigo para o mais recente"
                            icon={
                                <IconTile $tone="dark">
                                    <Clock3 size={22} aria-hidden="true" />
                                </IconTile>
                            }
                        />
                        {report.notResponded.length === 0 ? (
                            <Empty>Ninguém aguardando resposta neste período.</Empty>
                        ) : (
                            <Scroll>
                                <Table>
                                    <thead>
                                        <tr>
                                            <th scope="col">Cliente</th>
                                            <th scope="col">Telefone</th>
                                            <th scope="col">Canal</th>
                                            <th scope="col">Última proposta</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.notResponded.slice(0, 20).map(({ record, last }) => (
                                            <tr key={record.id}>
                                                <td>
                                                    <LinkButton onClick={() => onOpenClient(record.id)}>
                                                        {record.name}
                                                    </LinkButton>
                                                </td>
                                                <td>{formatOptionalPhone(record.phone, 'Sem telefone')}</td>
                                                <td>{record.channel}</td>
                                                <td>{formatRelativeTime(last)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </Scroll>
                        )}
                    </Card>
                </Wide>
            </Grid>
        </>
    );
};

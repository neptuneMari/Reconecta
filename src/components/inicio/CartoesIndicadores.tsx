import { useMemo, useState } from 'react';
import {
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    Percent,
    Send,
    MessageSquareReply,
    ThumbsUp,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { isRespostaDoCliente, type Cliente } from '../../types/cliente';
import {
    buildDailySeries,
    buildResumo,
    compareWithPrevious,
    getPresetRange,
    toCumulative,
} from '../../utils/relatorios';
import { PROPOSAL_EVENTS } from '../../utils/retornos';
import type { PeriodoDashboard } from './dashboardFilters';
import type { DashboardKpi } from './dashboardLayout';
import { Sparkline } from '../graficos/Sparkline';
import { ListaDetalhesClientes } from './ListaDetalhesClientes';
import { Card } from '../ui/Card';
import { Abrir, Grid, Kpi, Top, Icon, Value, Label, Bottom, Trend, Spark } from './CartoesIndicadores.styles';
import { theme } from '../../styles/theme';

export type DestinoIndicador = 'clientes' | 'interessados' | 'relatorios';

interface CartoesIndicadoresProps {
    clientes: Cliente[];
    hiddenKpis?: DashboardKpi[];
    onOpen?: (destino: DestinoIndicador) => void;
    periodo?: PeriodoDashboard;
    onOpenCliente?: (id: string) => void;
}

interface KpiItem {
    id: DashboardKpi;
    label: string;
    value: string;
    icon: LucideIcon;
    background: string;
    color: string;
    spark?: number[];
    sparkColor?: string;
    trend?: { current: number; previous: number };
    note?: string;
    destino: DestinoIndicador;
    matches?: Cliente[];
}

export const CartoesIndicadores = ({
    clientes,
    onOpen,
    periodo = 'tudo',
    onOpenCliente,
    hiddenKpis = [],
}: CartoesIndicadoresProps) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [limit, setLimit] = useState(20);
    const items = useMemo<KpiItem[]>(() => {
        const range = getPresetRange(periodo, clientes);
        const summary = buildResumo(clientes, range);
        const inRange = (date: string) => Date.parse(date) >= +range.start && Date.parse(date) <= +range.end;
        const proposals = clientes.filter((c) =>
            c.history.some((e) => inRange(e.date) && PROPOSAL_EVENTS.includes(e.type)),
        );
        const responses = clientes.filter((c) =>
            c.history.some((e) => inRange(e.date) && isRespostaDoCliente(e)),
        );
        const responseIds = new Set(responses.map((c) => c.id));
        const converted = proposals.filter((c) => responseIds.has(c.id));
        const series = buildDailySeries(clientes, getPresetRange('30d', clientes));
        const interessados = clientes.filter(({ response }) => response === 'Interessado').length;
        const encaminhados = clientes.filter(
            ({ response }) => response === 'Encaminhado ao especialista',
        ).length;

        return [
            {
                id: 'clientes',
                label: periodo === 'tudo' ? 'Total de clientes' : 'Clientes ativos',
                matches: clientes,
                value: clientes.length.toLocaleString('pt-BR'),
                icon: Users,
                background: theme.colors.background,
                color: theme.colors.text,
                spark: toCumulative(series.clientes),
                sparkColor: theme.chart.clientes,
                trend: compareWithPrevious(series.clientes),
                destino: 'clientes',
            },
            {
                id: 'propostas',
                label: 'Propostas enviadas',
                matches: proposals,
                value: summary.proposalsSent.toLocaleString('pt-BR'),
                icon: Send,
                background: theme.colors.background,
                color: theme.colors.text,
                spark: toCumulative(series.proposals),
                sparkColor: theme.chart.propostas,
                trend: compareWithPrevious(series.proposals),
                destino: 'relatorios',
            },
            {
                id: 'respostas',
                label: 'Respostas',
                value: responses.length.toLocaleString('pt-BR'),
                matches: responses,
                icon: MessageSquareReply,
                background: theme.colors.background,
                color: theme.colors.text,
                spark: toCumulative(series.responses),
                sparkColor: theme.chart.respostas,
                trend: compareWithPrevious(series.responses),
                destino: 'relatorios',
            },
            {
                id: 'taxa',
                label: 'Taxa de resposta',
                matches: converted,
                value: `${proposals.length ? Math.round((converted.length / proposals.length) * 100) : 0}%`,
                icon: Percent,
                background: theme.colors.background,
                color: theme.colors.text,
                note: `${converted.length} de ${proposals.length} clientes com proposta responderam no período`,
                destino: 'relatorios',
            },
            {
                id: 'interessados',
                label: 'Interessados (status atual)',
                matches: clientes.filter((c) => c.response === 'Interessado'),
                value: interessados.toLocaleString('pt-BR'),
                icon: ThumbsUp,
                background: theme.colors.background,
                color: theme.colors.text,
                note:
                    encaminhados > 0
                        ? `e mais ${encaminhados} já ${encaminhados === 1 ? 'encaminhado' : 'encaminhados'} ao especialista`
                        : 'Esperando o próximo passo',
                destino: 'interessados',
            },
        ];
    }, [clientes, periodo]);

    const visible = items.filter((item) => !hiddenKpis.includes(item.id));
    const detail = visible.find((item) => item.label === selected);
    return (
        <>
            {visible.length === 0 && <p>Nenhum indicador visível. Use Personalizar painel para exibi-los.</p>}
            <Grid aria-label="Indicadores">
                {visible.map(
                    ({
                        label,
                        value,
                        icon: ItemIcon,
                        background,
                        color,
                        spark,
                        sparkColor,
                        trend,
                        note,
                        destino,
                    }) => {
                        const direction =
                            !trend || trend.current === trend.previous
                                ? 'flat'
                                : trend.current > trend.previous
                                  ? 'up'
                                  : 'down';
                        const TrendIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight }[
                            direction
                        ];

                        return (
                            <Kpi key={label} $clickable={Boolean(onOpen || onOpenCliente)}>
                                <Top>
                                    <Label>{label}</Label>
                                    <Icon $background={background} $color={color} aria-hidden="true">
                                        <ItemIcon size={18} />
                                    </Icon>
                                </Top>
                                <Value>{value}</Value>
                                {(onOpen || onOpenCliente) && (
                                    <Abrir
                                        type="button"
                                        onClick={() => {
                                            if (onOpenCliente) {
                                                setSelected(label);
                                                setLimit(20);
                                            } else onOpen?.(destino);
                                        }}
                                        aria-label={`${label}: ${value}. Ver detalhes`}
                                    />
                                )}
                                <Bottom>
                                    {trend ? (
                                        <Trend
                                            $up={direction === 'up'}
                                            title={`${trend.previous} nos 7 dias anteriores`}
                                        >
                                            <TrendIcon size={16} aria-hidden="true" />
                                            {trend.current}
                                            <span>nos últimos 7 dias</span>
                                        </Trend>
                                    ) : (
                                        <Trend $up={false}>
                                            <span>{note}</span>
                                        </Trend>
                                    )}
                                    {spark && (
                                        <Spark>
                                            <Sparkline
                                                data={spark}
                                                color={sparkColor ?? color}
                                                label={`Tendência de ${label.toLowerCase()} nos últimos 30 dias`}
                                            />
                                        </Spark>
                                    )}
                                </Bottom>
                            </Kpi>
                        );
                    },
                )}
            </Grid>
            {detail && (
                <Card aria-label="Detalhes do indicador">
                    <ListaDetalhesClientes
                        title={detail.label}
                        description="Clientes únicos relacionados ao indicador."
                        clients={detail.matches ?? []}
                        limit={limit}
                        onMore={() => setLimit((n) => n + 20)}
                        onClose={() => setSelected(null)}
                        onOpen={onOpenCliente}
                    />
                </Card>
            )}
        </>
    );
};

import { useMemo } from 'react';
import {
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    Percent,
    Send,
    MessageSquareReply,
    Users,
    type LucideIcon,
} from 'lucide-react';
import type { ContactRecord } from '../../types/contact';
import {
    buildDailySeries,
    buildSummary,
    compareWithPrevious,
    getPresetRange,
    toCumulative,
} from '../../utils/reports';
import { Chart } from '../charts/Chart';
import { buildSparklineOption } from '../charts/chartOptions';
import { Grid, Kpi, Top, Icon, Value, Label, Bottom, Trend, Spark } from './KpiCards.styles';
import { theme } from '../../styles/theme';

interface KpiCardsProps {
    records: ContactRecord[];
}

interface KpiItem {
    label: string;
    value: string;
    icon: LucideIcon;
    background: string;
    color: string;
    spark?: number[];
    trend?: { current: number; previous: number };
    note?: string;
}

export const KpiCards = ({ records }: KpiCardsProps) => {
    const items = useMemo<KpiItem[]>(() => {
        const summary = buildSummary(records, getPresetRange('tudo', records));
        const series = buildDailySeries(records, getPresetRange('30d', records));

        return [
            {
                label: 'Total de clientes',
                value: records.length.toLocaleString('pt-BR'),
                icon: Users,
                background: theme.colors.ink,
                color: theme.colors.inverse,
                spark: toCumulative(series.clients),
                trend: compareWithPrevious(series.clients),
            },
            {
                label: 'Propostas enviadas',
                value: summary.proposalsSent.toLocaleString('pt-BR'),
                icon: Send,
                background: theme.colors.primarySoft,
                color: theme.colors.primary,
                spark: toCumulative(series.proposals),
                trend: compareWithPrevious(series.proposals),
            },
            {
                label: 'Respostas',
                value: summary.responded.toLocaleString('pt-BR'),
                icon: MessageSquareReply,
                background: theme.colors.successBg,
                color: theme.colors.success,
                spark: toCumulative(series.responses),
                trend: compareWithPrevious(series.responses),
            },
            {
                label: 'Taxa de resposta',
                value: `${summary.responseRate}%`,
                icon: Percent,
                background: theme.colors.primary,
                color: theme.colors.inverse,
                note: `${summary.responded} de ${summary.clientsWithProposal} clientes com proposta responderam`,
            },
        ];
    }, [records]);

    return (
        <Grid aria-label="Indicadores">
            {items.map(({ label, value, icon: ItemIcon, background, color, spark, trend, note }) => {
                const direction =
                    !trend || trend.current === trend.previous
                        ? 'flat'
                        : trend.current > trend.previous
                          ? 'up'
                          : 'down';
                const TrendIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight }[direction];

                return (
                    <Kpi key={label}>
                        <Top>
                            <Icon $background={background} $color={color} aria-hidden="true">
                                <ItemIcon size={24} />
                            </Icon>
                            <div>
                                <Value>{value}</Value>
                                <Label>{label}</Label>
                            </div>
                        </Top>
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
                                    <Chart
                                        option={buildSparklineOption(
                                            spark,
                                            label === 'Total de clientes' ? theme.colors.ink : color,
                                        )}
                                        height={44}
                                        ariaLabel={`Tendência de ${label.toLowerCase()} nos últimos 30 dias`}
                                    />
                                </Spark>
                            )}
                        </Bottom>
                    </Kpi>
                );
            })}
        </Grid>
    );
};

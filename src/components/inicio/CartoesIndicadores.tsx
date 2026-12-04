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
import type { Cliente } from '../../types/cliente';
import {
    buildDailySeries,
    buildResumo,
    compareWithPrevious,
    getPresetRange,
    toCumulative,
} from '../../utils/relatorios';
import { Chart } from '../graficos/Chart';
import { buildSparklineOption } from '../graficos/chartOptions';
import { Grid, Kpi, Top, Icon, Value, Label, Bottom, Trend, Spark } from './CartoesIndicadores.styles';
import { theme } from '../../styles/theme';

interface CartoesIndicadoresProps {
    clientes: Cliente[];
}

interface KpiItem {
    label: string;
    value: string;
    icon: LucideIcon;
    background: string;
    color: string;
    spark?: number[];
    sparkColor?: string;
    trend?: { current: number; previous: number };
    note?: string;
}

export const CartoesIndicadores = ({ clientes }: CartoesIndicadoresProps) => {
    const items = useMemo<KpiItem[]>(() => {
        const summary = buildResumo(clientes, getPresetRange('tudo', clientes));
        const series = buildDailySeries(clientes, getPresetRange('30d', clientes));

        return [
            {
                label: 'Total de clientes',
                value: clientes.length.toLocaleString('pt-BR'),
                icon: Users,
                background: theme.colors.ink,
                color: theme.colors.inverse,
                spark: toCumulative(series.clientes),
                sparkColor: theme.chart.clientes,
                trend: compareWithPrevious(series.clientes),
            },
            {
                label: 'Propostas enviadas',
                value: summary.proposalsSent.toLocaleString('pt-BR'),
                icon: Send,
                background: theme.colors.primarySoft,
                color: theme.colors.primary,
                spark: toCumulative(series.proposals),
                sparkColor: theme.chart.propostas,
                trend: compareWithPrevious(series.proposals),
            },
            {
                label: 'Respostas',
                value: summary.responded.toLocaleString('pt-BR'),
                icon: MessageSquareReply,
                background: theme.colors.successBg,
                color: theme.colors.success,
                spark: toCumulative(series.responses),
                sparkColor: theme.chart.respostas,
                trend: compareWithPrevious(series.responses),
            },
            {
                label: 'Taxa de resposta',
                value: `${summary.responseRate}%`,
                icon: Percent,
                background: theme.colors.primary,
                color: theme.colors.inverse,
                note: `${summary.responded} de ${summary.clientesComProposta} clientes com proposta responderam`,
            },
        ];
    }, [clientes]);

    return (
        <Grid aria-label="Indicadores">
            {items.map(
                ({ label, value, icon: ItemIcon, background, color, spark, sparkColor, trend, note }) => {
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
                                            option={buildSparklineOption(spark, sparkColor ?? color)}
                                            height={44}
                                            ariaLabel={`Tendência de ${label.toLowerCase()} nos últimos 30 dias`}
                                        />
                                    </Spark>
                                )}
                            </Bottom>
                        </Kpi>
                    );
                },
            )}
        </Grid>
    );
};

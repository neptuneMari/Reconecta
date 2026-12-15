import { useMemo } from 'react';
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
import { Abrir, Grid, Kpi, Top, Icon, Value, Label, Bottom, Trend, Spark } from './CartoesIndicadores.styles';
import { theme } from '../../styles/theme';

export type DestinoIndicador = 'clientes' | 'interessados' | 'relatorios';

interface CartoesIndicadoresProps {
    clientes: Cliente[];
    onOpen?: (destino: DestinoIndicador) => void;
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
    destino: DestinoIndicador;
}

export const CartoesIndicadores = ({ clientes, onOpen }: CartoesIndicadoresProps) => {
    const items = useMemo<KpiItem[]>(() => {
        const summary = buildResumo(clientes, getPresetRange('tudo', clientes));
        const series = buildDailySeries(clientes, getPresetRange('30d', clientes));
        const interessados = clientes.filter(({ response }) => response === 'Interessado').length;
        const encaminhados = clientes.filter(
            ({ response }) => response === 'Encaminhado ao especialista',
        ).length;

        return [
            {
                label: 'Total de clientes',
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
                label: 'Propostas enviadas',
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
                label: 'Respostas',
                value: summary.responded.toLocaleString('pt-BR'),
                icon: MessageSquareReply,
                background: theme.colors.background,
                color: theme.colors.text,
                spark: toCumulative(series.responses),
                sparkColor: theme.chart.respostas,
                trend: compareWithPrevious(series.responses),
                destino: 'relatorios',
            },
            {
                label: 'Taxa de resposta',
                value: `${summary.responseRate}%`,
                icon: Percent,
                background: theme.colors.background,
                color: theme.colors.text,
                note: `${summary.responded} de ${summary.clientesComProposta} clientes com proposta responderam`,
                destino: 'relatorios',
            },
            {
                label: 'Interessados',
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
    }, [clientes]);

    return (
        <Grid aria-label="Indicadores">
            {items.map(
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
                    const TrendIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight }[direction];

                    return (
                        <Kpi key={label} $clickable={Boolean(onOpen)}>
                            <Top>
                                <Label>{label}</Label>
                                <Icon $background={background} $color={color} aria-hidden="true">
                                    <ItemIcon size={18} />
                                </Icon>
                            </Top>
                            <Value>{value}</Value>
                            {onOpen && (
                                <Abrir
                                    type="button"
                                    onClick={() => onOpen(destino)}
                                    aria-label={`${label}: ${value}. ${destino === 'relatorios' ? 'Ver nos relatórios' : 'Ver a lista de clientes'}`}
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

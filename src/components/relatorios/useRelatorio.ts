import { useMemo } from 'react';
import { theme } from '../../styles/theme';
import { RESPOSTAS_CLIENTE, type Cliente } from '../../types/cliente';
import {
    buildDailySeries,
    buildIndicadoresOperacionais,
    buildResumo,
    getSemResposta,
    getPresetRange,
    parseInputDate,
    toCumulative,
    type DateRange,
    type PeriodoRelatorio,
} from '../../utils/relatorios';
import { buildBarOption, buildDonutOption, buildLineOption } from '../charts/chartOptions';
import type { SeriesMode } from '../charts/ModeToggle';
import type { CustomRange } from './FiltroPeriodo';

const RESPONSE_COLORS = ['#8C909A', '#F28B8E', theme.colors.success, '#B3261E'];

const toCustomRange = ({ start, end }: CustomRange): DateRange => {
    const from = parseInputDate(start);
    const to = parseInputDate(end, true);
    return from <= to
        ? { start: from, end: to }
        : { start: parseInputDate(end), end: parseInputDate(start, true) };
};

const getPreviousRange = ({ start, end }: DateRange): DateRange => {
    const length = end.getTime() - start.getTime() + 1;
    const previousEnd = new Date(start.getTime() - 1);
    return { start: new Date(previousEnd.getTime() - length + 1), end: previousEnd };
};

export const useRelatorio = (
    clientes: Cliente[],
    period: PeriodoRelatorio,
    custom: CustomRange,
    mode: SeriesMode,
) => {
    const range = useMemo<DateRange>(
        () => (period === 'personalizado' ? toCustomRange(custom) : getPresetRange(period, clientes)),
        [period, custom, clientes],
    );

    const report = useMemo(() => {
        const summary = buildResumo(clientes, range);
        const previousSummary =
            period === 'tudo' ? undefined : buildResumo(clientes, getPreviousRange(range));
        const series = buildDailySeries(clientes, range);
        const { byChannel, byResponse } = summary;
        const shape = (values: number[]) => (mode === 'acumulado' ? toCumulative(values) : values);

        return {
            summary,
            previousSummary,
            insights: buildIndicadoresOperacionais(clientes, range),
            notResponded: getSemResposta(clientes, range),
            line: buildLineOption(series.labels, [
                { name: 'Clientes', data: shape(series.clientes), color: theme.colors.ink },
                { name: 'Propostas', data: shape(series.proposals), color: theme.colors.primary },
                { name: 'Respostas', data: shape(series.responses), color: theme.colors.success },
            ]),
            donut: buildDonutOption(
                [
                    { name: 'WhatsApp', value: byChannel.whatsapp, color: theme.colors.primary },
                    { name: 'E-mail', value: byChannel.email, color: theme.colors.ink },
                    { name: 'Sem contato', value: byChannel.noContact, color: '#C9CCD3' },
                    { name: 'Pediu para sair', value: byChannel.optOut, color: '#F28B8E' },
                ].filter(({ value }) => value > 0),
                `${summary.clientesComProposta}\ncom proposta`,
            ),
            bar: buildBarOption(
                [...RESPOSTAS_CLIENTE],
                RESPOSTAS_CLIENTE.map((response) => byResponse[response]),
                RESPONSE_COLORS,
            ),
        };
    }, [clientes, range, mode, period]);

    return { range, ...report };
};

import { useMemo } from 'react';
import {
    Ban,
    CalendarClock,
    Hourglass,
    Mail,
    MailX,
    MessageCircle,
    PhoneOff,
    ThumbsDown,
    ThumbsUp,
    UserCheck,
} from 'lucide-react';
import { theme } from '../styles/theme';
import { RESPOSTAS_CLIENTE, type Cliente, type RespostaCliente } from '../types/cliente';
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
} from '../utils/relatorios';
import { linhasEvolucao } from '../components/graficos/chartOptions';
import { buildLineOption } from '../components/graficos/chartOptions';
import type { SeriesMode } from '../components/graficos/ModeToggle';
import type { Barra } from '../components/graficos/BarrasHorizontais';
import type { Segmento } from '../components/graficos/BarraSegmentada';
import type { CustomRange } from '../components/relatorios/FiltroPeriodo';

const RESPONSE_STYLE: Record<RespostaCliente, Pick<Barra, 'color' | 'icon'>> = {
    'Aguardando resposta': { color: theme.chart.neutro, icon: Hourglass },
    Interessado: { color: theme.chart.clientes, icon: ThumbsUp },
    'Pediu para entrar em contato depois': { color: theme.chart.clientes, icon: CalendarClock },
    'Encaminhado ao especialista': { color: theme.chart.respostas, icon: UserCheck },
    'Não interessado': { color: theme.chart.propostas, icon: ThumbsDown },
    'Não recebe e-mail': { color: theme.chart.neutro, icon: MailX },
};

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
            evolutionRows: linhasEvolucao(
                series.labels,
                shape(series.clientes),
                shape(series.proposals),
                shape(series.responses),
            ),
            line: buildLineOption(series.labels, [
                { name: 'Clientes', data: shape(series.clientes), color: theme.chart.clientes },
                { name: 'Propostas', data: shape(series.proposals), color: theme.chart.propostas },
                { name: 'Respostas', data: shape(series.responses), color: theme.chart.respostas },
            ]),
            canais: [
                {
                    name: 'WhatsApp',
                    value: byChannel.whatsapp,
                    color: theme.chart.whatsapp,
                    icon: MessageCircle,
                },
                { name: 'E-mail', value: byChannel.email, color: theme.chart.email, icon: Mail },
                { name: 'Pediu para sair', value: byChannel.optOut, color: theme.chart.saida, icon: Ban },
                {
                    name: 'Sem contato',
                    value: byChannel.noContact,
                    color: theme.chart.neutro,
                    icon: PhoneOff,
                },
            ] satisfies Segmento[],
            respostas: RESPOSTAS_CLIENTE.map((response): Barra => ({
                name: response,
                value: byResponse[response],
                ...RESPONSE_STYLE[response],
            })),
        };
    }, [clientes, range, mode, period]);

    return { range, ...report };
};

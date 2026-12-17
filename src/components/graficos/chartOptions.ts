import type { ChartOption } from './Chart';
import { theme } from '../../styles/theme';

const FONT = 'Inter, system-ui, sans-serif';
const { muted, text, surface, border } = theme.colors;

export interface LineSeries {
    name: string;
    data: number[];
    color: string;
}

interface TooltipItem {
    seriesName: string;
    value: number;
    color: string;
    axisValueLabel: string;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const formatTooltip = (items: TooltipItem | TooltipItem[]) => {
    const list = Array.isArray(items) ? items : [items];
    if (list.length === 0) return '';

    const rows = list
        .map(
            ({ seriesName, value, color }) => `
                <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
                    <span style="width:10px;height:10px;border-radius:3px;background:${color}"></span>
                    <span style="flex:1;color:${muted}">${escapeHtml(seriesName)}</span>
                    <strong style="font-variant-numeric:tabular-nums;color:${text}">${value}</strong>
                </div>`,
        )
        .join('');

    return `<div style="min-width:150px">
        <div style="font-weight:600;color:${text}">${escapeHtml(list[0].axisValueLabel)}</div>${rows}
    </div>`;
};

export const buildLineOption = (labels: string[], series: LineSeries[]): ChartOption => ({
    textStyle: { fontFamily: FONT },
    animationDuration: 180,
    tooltip: {
        trigger: 'axis',
        backgroundColor: surface,
        borderColor: border,
        borderWidth: 1,
        padding: [10, 12],
        extraCssText: 'box-shadow: 0 6px 20px rgba(16, 17, 20, 0.12); border-radius: 8px;',
        textStyle: { fontFamily: FONT, fontSize: 12 },
        axisPointer: { type: 'line', lineStyle: { color: muted, type: 'dashed', width: 1 } },
        formatter: formatTooltip,
    },
    legend: {
        top: 0,
        left: 0,
        icon: 'roundRect',
        itemWidth: 12,
        itemHeight: 4,
        itemGap: 18,
        textStyle: {
            color: muted,
            fontSize: 12,
            rich: { valor: { color: text, fontWeight: 600, padding: [0, 0, 0, 4] } },
        },
        formatter: (name: string) => {
            const last = series.find((item) => item.name === name)?.data.at(-1);
            return last === undefined ? name : `${name} {valor|${last}}`;
        },
    },
    grid: { top: 40, right: 16, bottom: 4, left: 4, containLabel: true },
    xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
        axisLine: { lineStyle: { color: border } },
        axisTick: { show: false },
        axisLabel: { color: muted, fontSize: 11, hideOverlap: true, margin: 12 },
    },
    yAxis: {
        type: 'value',
        minInterval: 1,
        splitNumber: 4,
        splitLine: { lineStyle: { color: theme.chart.grid, type: 'dashed' } },
        axisLabel: { color: muted, fontSize: 11 },
    },
    series: series.map(({ name, data, color }, index) => ({
        name,
        type: 'line',
        data,
        symbol: 'circle',
        symbolSize: 8,
        showSymbol: false,
        cursor: 'pointer',
        lineStyle: { width: 2, color },
        itemStyle: { color, borderColor: surface, borderWidth: 2 },
        emphasis: { focus: 'series', lineStyle: { width: 3 } },
        areaStyle: index === 0 ? { color, opacity: 0.07 } : undefined,
    })),
});

export const buildSparklineOption = (data: number[], color: string): ChartOption => ({
    grid: { top: 6, right: 6, bottom: 6, left: 2 },
    xAxis: { type: 'category', show: false, boundaryGap: false, data: data.map((_, index) => index) },
    yAxis: { type: 'value', show: false, min: 0 },
    tooltip: { show: false },
    series: [
        {
            type: 'line',
            data: data.map((value, index) =>
                index === data.length - 1
                    ? {
                          value,
                          symbol: 'circle',
                          symbolSize: 7,
                          itemStyle: { color, borderColor: surface, borderWidth: 2 },
                      }
                    : value,
            ),
            symbol: 'none',
            lineStyle: { width: 2, color },
            areaStyle: { color, opacity: 0.08 },
        },
    ],
});

export interface LinhaEvolucao {
    id: string;
    periodo: string;
    clientes: number;
    propostas: number;
    respostas: number;
}

export function linhasEvolucao(
    labels: string[],
    clientes: number[],
    propostas: number[],
    respostas: number[],
): LinhaEvolucao[] {
    return labels.map((periodo, index) => ({
        id: String(index),
        periodo,
        clientes: clientes[index],
        propostas: propostas[index],
        respostas: respostas[index],
    }));
}

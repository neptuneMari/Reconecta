import type { ChartOption } from './Chart';
import { theme } from '../../styles/theme';

const FONT = 'Inter, system-ui, sans-serif';
const MUTED = theme.colors.muted;
const GRID_LINE = '#ECEDF0';

const tooltip = {
    backgroundColor: theme.colors.ink,
    borderWidth: 0,
    textStyle: { color: theme.colors.inverse, fontFamily: FONT, fontSize: 12 },
    padding: [8, 12],
};

export interface LineSeries {
    name: string;
    data: number[];
    color: string;
}

export const buildLineOption = (labels: string[], series: LineSeries[]): ChartOption => ({
    textStyle: { fontFamily: FONT },
    tooltip: { ...tooltip, trigger: 'axis' },
    legend: { top: 0, icon: 'circle', itemWidth: 10, textStyle: { color: MUTED, fontSize: 12 } },
    grid: { top: 40, right: 16, bottom: 8, left: 8, containLabel: true },
    xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
        axisLine: { lineStyle: { color: GRID_LINE } },
        axisTick: { show: false },
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true },
    },
    yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: GRID_LINE } },
        axisLabel: { color: MUTED, fontSize: 11 },
    },
    series: series.map(({ name, data, color }) => ({
        name,
        type: 'line',
        data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        showSymbol: data.length <= 31,
        lineStyle: { width: 2.5, color },
        itemStyle: { color, borderColor: theme.colors.inverse, borderWidth: 2 },
        areaStyle: {
            color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                    { offset: 0, color: `${color}33` },
                    { offset: 1, color: `${color}00` },
                ],
            },
        },
    })),
});

export const buildSparklineOption = (data: number[], color: string): ChartOption => ({
    grid: { top: 4, right: 2, bottom: 4, left: 2 },
    xAxis: { type: 'category', show: false, boundaryGap: false, data: data.map((_, index) => index) },
    yAxis: { type: 'value', show: false, min: 0 },
    tooltip: { show: false },
    series: [
        {
            type: 'line',
            data,
            smooth: true,
            symbol: 'none',
            lineStyle: { width: 2, color },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                        { offset: 0, color: `${color}40` },
                        { offset: 1, color: `${color}00` },
                    ],
                },
            },
        },
    ],
});

export interface SliceData {
    name: string;
    value: number;
    color: string;
}

export const buildDonutOption = (data: SliceData[], centerLabel: string): ChartOption => ({
    textStyle: { fontFamily: FONT },
    tooltip: { ...tooltip, trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, icon: 'circle', itemWidth: 10, textStyle: { color: MUTED, fontSize: 12 } },
    series: [
        {
            type: 'pie',
            radius: ['58%', '80%'],
            center: ['50%', '44%'],
            avoidLabelOverlap: true,
            itemStyle: { borderColor: theme.colors.inverse, borderWidth: 3, borderRadius: 6 },
            label: {
                show: true,
                position: 'center',
                formatter: () => centerLabel,
                fontSize: 15,
                fontWeight: 700,
                color: theme.colors.text,
            },
            labelLine: { show: false },
            data: data.map(({ name, value, color }) => ({ name, value, itemStyle: { color } })),
        },
    ],
});

export const buildBarOption = (categories: string[], values: number[], colors: string[]): ChartOption => ({
    textStyle: { fontFamily: FONT },
    tooltip: { ...tooltip, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 8, right: 36, bottom: 8, left: 8, containLabel: true },
    xAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: GRID_LINE } },
        axisLabel: { color: MUTED },
    },
    yAxis: {
        type: 'category',
        data: categories,
        inverse: true,
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { color: theme.colors.text, fontSize: 12 },
    },
    series: [
        {
            type: 'bar',
            barWidth: 18,
            data: values.map((value, index) => ({
                value,
                itemStyle: { color: colors[index % colors.length] },
            })),
            itemStyle: { borderRadius: [0, 6, 6, 0] },
            label: { show: true, position: 'right', color: MUTED, fontWeight: 600 },
        },
    ],
});

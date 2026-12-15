import { useEffect, useRef } from 'react';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { resolverCor, useTema } from '../../styles/aparencia';
import { Container } from './Chart.styles';

export type ChartOption = EChartsCoreOption;

let echartsPromise: Promise<typeof import('./echartsSetup').echarts> | undefined;

const loadEcharts = () => {
    echartsPromise ??= import('./echartsSetup').then(({ echarts }) => echarts);
    return echartsPromise;
};

const resolverCores = (value: unknown): unknown => {
    if (typeof value === 'string') return /^(var|light-dark)\(/.test(value) ? resolverCor(value) : value;
    if (Array.isArray(value)) return value.map(resolverCores);
    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype)
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolverCores(item)]));
    return value;
};

const preparar = (option: ChartOption) => resolverCores(option) as ChartOption;

interface ChartProps {
    option: ChartOption;
    height: number;
    ariaLabel: string;
}

export const Chart = ({ option, height, ariaLabel }: ChartProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<ECharts | null>(null);
    const optionRef = useRef(option);
    const [tema] = useTema();

    useEffect(() => {
        let isMounted = true;
        let observer: ResizeObserver | undefined;

        void loadEcharts().then((echarts) => {
            if (!isMounted || !containerRef.current) return;

            const chart = echarts.init(containerRef.current, undefined, { renderer: 'canvas' });
            chart.setOption(preparar(optionRef.current), { notMerge: true });
            chartRef.current = chart;

            observer = new ResizeObserver(() => chart.resize());
            observer.observe(containerRef.current);
        });

        return () => {
            isMounted = false;
            observer?.disconnect();
            chartRef.current?.dispose();
            chartRef.current = null;
        };
    }, []);

    useEffect(() => {
        optionRef.current = option;
        chartRef.current?.setOption(preparar(option), { notMerge: true });
    }, [option, tema]);

    return <Container ref={containerRef} style={{ height }} role="img" aria-label={ariaLabel} />;
};

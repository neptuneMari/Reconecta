import { useEffect, useRef } from 'react';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { Container } from './Chart.styles';

export type ChartOption = EChartsCoreOption;

let echartsPromise: Promise<typeof import('./echartsSetup').echarts> | undefined;

/** O ECharts é pesado: só é baixado quando o primeiro gráfico aparece na tela. */
const loadEcharts = () => {
    echartsPromise ??= import('./echartsSetup').then(({ echarts }) => echarts);
    return echartsPromise;
};

interface ChartProps {
    option: ChartOption;
    height: number;
    ariaLabel: string;
}

export const Chart = ({ option, height, ariaLabel }: ChartProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<ECharts | null>(null);
    const optionRef = useRef(option);

    useEffect(() => {
        let isMounted = true;
        let observer: ResizeObserver | undefined;

        void loadEcharts().then((echarts) => {
            if (!isMounted || !containerRef.current) return;

            const chart = echarts.init(containerRef.current, undefined, { renderer: 'canvas' });
            chart.setOption(optionRef.current, { notMerge: true });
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
        chartRef.current?.setOption(option, { notMerge: true });
    }, [option]);

    return <Container ref={containerRef} style={{ height }} role="img" aria-label={ariaLabel} />;
};

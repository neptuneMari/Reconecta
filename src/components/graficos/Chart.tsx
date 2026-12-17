import { useEffect, useRef, useState } from 'react';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { resolverCor, useTema } from '../../styles/aparencia';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePreferenciasVisuais } from '../../styles/preferenciasVisuais';
import { Button } from '../ui/Button';
import { Container, Failure } from './Chart.styles';

export type ChartOption = EChartsCoreOption;

let echartsPromise: Promise<typeof import('./echartsSetup').echarts> | undefined;

const loadEcharts = () => {
    echartsPromise ??= import('./echartsSetup').then(({ echarts }) => echarts);
    return echartsPromise.catch((error) => {
        echartsPromise = undefined;
        throw error;
    });
};

const resolverCores = (value: unknown): unknown => {
    if (typeof value === 'string') return /^(var|light-dark)\(/.test(value) ? resolverCor(value) : value;
    if (Array.isArray(value)) return value.map(resolverCores);
    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype)
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolverCores(item)]));
    return value;
};

const preparar = (option: ChartOption, reduzir: boolean): ChartOption => ({
    ...(resolverCores(option) as ChartOption),
    ...(reduzir ? { animation: false } : {}),
});

interface ChartProps {
    option: ChartOption;
    height: number;
    ariaLabel: string;
    onSelect?: (index: number) => void;
}

export const Chart = ({ option, height, ariaLabel, onSelect }: ChartProps) => {
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<ECharts | null>(null);
    const optionRef = useRef(option);
    const [tema] = useTema();
    const { reduzirMovimento } = usePreferenciasVisuais();
    const movimentoSistema = useMediaQuery('(prefers-reduced-motion: reduce)');
    const reduzir = reduzirMovimento || movimentoSistema;
    const reduzirRef = useRef(reduzir);
    const selectRef = useRef(onSelect);
    useEffect(() => {
        selectRef.current = onSelect;
    }, [onSelect]);

    useEffect(() => {
        let isMounted = true;
        let observer: ResizeObserver | undefined;
        let frame = 0;

        void loadEcharts()
            .then((echarts) => {
                if (!isMounted || !containerRef.current) return;

                const chart = echarts.init(containerRef.current, undefined, { renderer: 'canvas' });
                chartRef.current = chart;
                chart.setOption(preparar(optionRef.current, reduzirRef.current), { notMerge: true });
                chart.on('click', (event) => {
                    if (event.componentType === 'series' && typeof event.dataIndex === 'number')
                        selectRef.current?.(event.dataIndex);
                });

                if (typeof ResizeObserver !== 'undefined')
                    observer = new ResizeObserver(() => {
                        cancelAnimationFrame(frame);
                        frame = requestAnimationFrame(() => {
                            if (isMounted && !chart.isDisposed()) chart.resize();
                        });
                    });
                observer?.observe(containerRef.current);
            })
            .catch(() => {
                if (isMounted) {
                    chartRef.current?.dispose();
                    chartRef.current = null;
                    setFailed(true);
                }
            });

        return () => {
            isMounted = false;
            observer?.disconnect();
            cancelAnimationFrame(frame);
            chartRef.current?.dispose();
            chartRef.current = null;
        };
    }, [attempt]);

    useEffect(() => {
        optionRef.current = option;
        reduzirRef.current = reduzir;
        try {
            chartRef.current?.setOption(preparar(option, reduzir), { notMerge: true });
        } catch (error) {
            console.error('Não foi possível atualizar o gráfico.', error);
            chartRef.current?.dispose();
            chartRef.current = null;
            setFailed(true);
        }
    }, [option, tema, reduzir]);

    if (failed)
        return (
            <Failure style={{ minHeight: height }}>
                <p role="status">Não foi possível carregar o gráfico.</p>
                <Button
                    $variant="secondary"
                    onClick={() => {
                        setFailed(false);
                        setAttempt((value) => value + 1);
                    }}
                >
                    Tentar novamente
                </Button>
            </Failure>
        );
    return <Container ref={containerRef} style={{ height }} role="img" aria-label={ariaLabel} />;
};

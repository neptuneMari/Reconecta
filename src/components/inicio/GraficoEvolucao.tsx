import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import {
    buildDailySeries,
    getPresetRange,
    PERIOD_LABELS,
    toCumulative,
    type PeriodPreset,
} from '../../utils/relatorios';
import { ModeToggle, type SeriesMode } from '../graficos/ModeToggle';
import { Chart } from '../graficos/Chart';
import { buildLineOption } from '../graficos/chartOptions';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Select, Actions } from './GraficoEvolucao.styles';
import { theme } from '../../styles/theme';

interface GraficoEvolucaoProps {
    clientes: Cliente[];
}

const PRESETS: PeriodPreset[] = ['7d', '30d', '90d'];

export const GraficoEvolucao = ({ clientes }: GraficoEvolucaoProps) => {
    const [preset, setPreset] = useState<PeriodPreset>('30d');
    const [mode, setMode] = useState<SeriesMode>('acumulado');

    const { option, summary } = useMemo(() => {
        const series = buildDailySeries(clientes, getPresetRange(preset, clientes));
        const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);
        const shape = (values: number[]) => (mode === 'acumulado' ? toCumulative(values) : values);

        return {
            option: buildLineOption(series.labels, [
                { name: 'Clientes', data: shape(series.clientes), color: theme.chart.clientes },
                { name: 'Propostas', data: shape(series.proposals), color: theme.chart.propostas },
                { name: 'Respostas', data: shape(series.responses), color: theme.chart.respostas },
            ]),
            summary: `${total(series.clientes)} clientes, ${total(series.proposals)} propostas e ${total(series.responses)} respostas`,
        };
    }, [clientes, preset, mode]);

    return (
        <Card aria-labelledby="evolution-title">
            <CardHeader
                titleId="evolution-title"
                title="Evolução dos contatos"
                icon={
                    <IconTile $tone="soft">
                        <BarChart3 size={22} aria-hidden="true" />
                    </IconTile>
                }
                action={
                    <Actions>
                        <ModeToggle value={mode} onChange={setMode} />
                        <Select
                            aria-label="Período do gráfico"
                            value={preset}
                            onChange={({ target }) => setPreset(target.value as PeriodPreset)}
                        >
                            {PRESETS.map((value) => (
                                <option key={value} value={value}>
                                    {PERIOD_LABELS[value]}
                                </option>
                            ))}
                        </Select>
                    </Actions>
                }
            />
            <Chart
                option={option}
                height={280}
                ariaLabel={`Gráfico de linhas ${mode === 'acumulado' ? 'acumulado' : 'por dia'}, ${PERIOD_LABELS[preset].toLowerCase()}: ${summary}.`}
            />
        </Card>
    );
};

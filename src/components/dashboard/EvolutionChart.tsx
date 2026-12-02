import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { ContactRecord } from '../../types/contact';
import {
    buildDailySeries,
    getPresetRange,
    PERIOD_LABELS,
    toCumulative,
    type PeriodPreset,
} from '../../utils/reports';
import { ModeToggle, type SeriesMode } from '../charts/ModeToggle';
import { Chart } from '../charts/Chart';
import { buildLineOption } from '../charts/chartOptions';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Select, Actions } from './EvolutionChart.styles';
import { theme } from '../../styles/theme';

interface EvolutionChartProps {
    records: ContactRecord[];
}

const PRESETS: PeriodPreset[] = ['7d', '30d', '90d'];

export const EvolutionChart = ({ records }: EvolutionChartProps) => {
    const [preset, setPreset] = useState<PeriodPreset>('30d');
    const [mode, setMode] = useState<SeriesMode>('acumulado');

    const { option, summary } = useMemo(() => {
        const series = buildDailySeries(records, getPresetRange(preset, records));
        const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);
        const shape = (values: number[]) => (mode === 'acumulado' ? toCumulative(values) : values);

        return {
            option: buildLineOption(series.labels, [
                { name: 'Clientes', data: shape(series.clients), color: theme.colors.ink },
                { name: 'Propostas', data: shape(series.proposals), color: theme.colors.primary },
                { name: 'Respostas', data: shape(series.responses), color: theme.colors.success },
            ]),
            summary: `${total(series.clients)} clientes, ${total(series.proposals)} propostas e ${total(series.responses)} respostas`,
        };
    }, [records, preset, mode]);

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

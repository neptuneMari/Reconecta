import { CalendarRange } from 'lucide-react';
import { PERIOD_LABELS, PERIODOS_RELATORIO, type PeriodoRelatorio } from '../../utils/relatorios';
import { Chip, DateInputs } from './FiltroPeriodo.styles';

export interface CustomRange {
    start: string;
    end: string;
}

interface FiltroPeriodoProps {
    period: PeriodoRelatorio;
    custom: CustomRange;
    onPeriodChange: (period: PeriodoRelatorio) => void;
    onCustomChange: (custom: CustomRange) => void;
}

const periodName = (period: PeriodoRelatorio) =>
    period === 'personalizado' ? 'Personalizado' : PERIOD_LABELS[period];

export const FiltroPeriodo = ({ period, custom, onPeriodChange, onCustomChange }: FiltroPeriodoProps) => (
    <>
        <CalendarRange size={20} aria-hidden="true" />
        {PERIODOS_RELATORIO.map((item) => (
            <Chip
                key={item}
                $active={period === item}
                aria-pressed={period === item}
                onClick={() => onPeriodChange(item)}
            >
                {periodName(item)}
            </Chip>
        ))}
        {period === 'personalizado' && (
            <DateInputs>
                <label>
                    De
                    <input
                        type="date"
                        value={custom.start}
                        onChange={({ target }) =>
                            target.value && onCustomChange({ ...custom, start: target.value })
                        }
                    />
                </label>
                <label>
                    até
                    <input
                        type="date"
                        value={custom.end}
                        onChange={({ target }) =>
                            target.value && onCustomChange({ ...custom, end: target.value })
                        }
                    />
                </label>
            </DateInputs>
        )}
    </>
);

import { CalendarRange } from 'lucide-react';
import { PERIOD_LABELS, REPORT_PERIODS, type ReportPeriod } from '../../utils/reports';
import { Chip, DateInputs } from './PeriodFilter.styles';

export interface CustomRange {
    start: string;
    end: string;
}

interface PeriodFilterProps {
    period: ReportPeriod;
    custom: CustomRange;
    onPeriodChange: (period: ReportPeriod) => void;
    onCustomChange: (custom: CustomRange) => void;
}

const periodName = (period: ReportPeriod) =>
    period === 'personalizado' ? 'Personalizado' : PERIOD_LABELS[period];

export const PeriodFilter = ({ period, custom, onPeriodChange, onCustomChange }: PeriodFilterProps) => (
    <>
        <CalendarRange size={20} aria-hidden="true" />
        {REPORT_PERIODS.map((item) => (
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

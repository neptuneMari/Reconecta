import { DateField } from '../ui/DateField';
import { useState } from 'react';
import { AnchoredPanel } from '../ui/AnchoredPanel';
import { Button } from '../ui/Button';
import { CalendarRange, ChevronDown } from 'lucide-react';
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

export const FiltroPeriodo = ({ period, custom, onPeriodChange, onCustomChange }: FiltroPeriodoProps) => {
    const [open, setOpen] = useState(false);
    return (
        <AnchoredPanel
            open={open}
            onClose={() => setOpen(false)}
            label="Período do relatório"
            trigger={(id) => (
                <Button
                    $variant="secondary"
                    aria-expanded={open}
                    aria-controls={open ? id : undefined}
                    aria-haspopup="dialog"
                    onClick={() => setOpen(!open)}
                >
                    <CalendarRange size={18} /> {periodName(period)} <ChevronDown size={16} />
                </Button>
            )}
        >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PERIODOS_RELATORIO.map((item) => (
                    <Chip
                        key={item}
                        $active={period === item}
                        aria-pressed={period === item}
                        onClick={() => {
                            onPeriodChange(item);
                            if (item !== 'personalizado') setOpen(false);
                        }}
                    >
                        {periodName(item)}
                    </Chip>
                ))}
            </div>
            {period === 'personalizado' && (
                <DateInputs>
                    <DateField
                        label="De"
                        value={custom.start}
                        onChange={({ target }) =>
                            target.value && onCustomChange({ ...custom, start: target.value })
                        }
                    />
                    <DateField
                        label="até"
                        value={custom.end}
                        onChange={({ target }) =>
                            target.value && onCustomChange({ ...custom, end: target.value })
                        }
                    />
                </DateInputs>
            )}
        </AnchoredPanel>
    );
};

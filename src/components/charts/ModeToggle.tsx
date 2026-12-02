import { Group, Option } from './ModeToggle.styles';

export type SeriesMode = 'acumulado' | 'dia';

interface ModeToggleProps {
    value: SeriesMode;
    onChange: (mode: SeriesMode) => void;
}

const OPTIONS: { value: SeriesMode; label: string }[] = [
    { value: 'acumulado', label: 'Acumulado' },
    { value: 'dia', label: 'Por dia' },
];

export const ModeToggle = ({ value, onChange }: ModeToggleProps) => (
    <Group role="group" aria-label="Forma de exibir o gráfico">
        {OPTIONS.map((option) => (
            <Option
                key={option.value}
                $active={value === option.value}
                aria-pressed={value === option.value}
                onClick={() => onChange(option.value)}
            >
                {option.label}
            </Option>
        ))}
    </Group>
);

import { useEffect, useRef } from 'react';
import { fromChaveDia, getFeriado, type ChaveDia } from '../../utils/agenda';
import { moverDia } from '../../utils/planner';
import { Strip, StripDay } from './FaixaDias.styles';

interface FaixaDiasProps {
    today: ChaveDia;
    selected: ChaveDia;
    tarefasPorDia: Map<ChaveDia, unknown[]>;
    onSelect: (day: ChaveDia) => void;
}

const ANTES = 7;
const DEPOIS = 21;

export const FaixaDias = ({ today, selected, tarefasPorDia, onSelect }: FaixaDiasProps) => {
    const ref = useRef<HTMLDivElement>(null);
    const days = Array.from({ length: ANTES + DEPOIS + 1 }, (_, index) => moverDia(selected, index - ANTES));

    useEffect(() => {
        ref.current
            ?.querySelector('[aria-current="date"]')
            ?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }, [selected]);

    return (
        <Strip ref={ref} role="listbox" aria-label="Escolher o dia">
            {days.map((day) => {
                const date = fromChaveDia(day);
                const count = tarefasPorDia.get(day)?.length ?? 0;
                return (
                    <StripDay
                        key={day}
                        type="button"
                        role="option"
                        aria-selected={day === selected}
                        aria-current={day === selected ? 'date' : undefined}
                        aria-label={`${date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${count} a fazer`}
                        $selected={day === selected}
                        $today={day === today}
                        $holiday={Boolean(getFeriado(day))}
                        onClick={() => onSelect(day)}
                    >
                        <span>{date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span>
                        <strong>{date.getDate()}</strong>
                        <i aria-hidden="true">{count > 0 ? count : ''}</i>
                    </StripDay>
                );
            })}
        </Strip>
    );
};

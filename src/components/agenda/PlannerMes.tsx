import { fromChaveDia, getFeriado, semanasDoMes, type ChaveDia } from '../../utils/agenda';
import { horarioDaTarefa, tomDaTarefa, type Feito, type Tarefa, type Tom } from '../../utils/planner';
import { Chip, Feriado, Legenda, Swatch } from './Planner.styles';
import { Cell, Contagens, DayNumber, Grid, WeekDays } from './PlannerMes.styles';
import type { ArrastarSoltar } from './useArrastarSoltar';
import { capitalize, formatClock } from '../../utils/format';

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const POR_DIA = 3;
const ORDEM_TONS: Tom[] = ['atrasado', 'agendado', 'previsto', 'feito'];
const NOME_TOM: Record<Tom, [string, string]> = {
    atrasado: ['atrasado', 'atrasados'],
    agendado: ['agendado', 'agendados'],
    previsto: ['sem resposta', 'sem resposta'],
    feito: ['feito', 'feitos'],
};

const contarTons = (eventos: Evento[]) =>
    ORDEM_TONS.map((tom) => ({ tom, total: eventos.filter((evento) => evento.tom === tom).length })).filter(
        ({ total }) => total > 0,
    );

interface PlannerMesProps {
    today: ChaveDia;
    cursor: ChaveDia;
    selected: ChaveDia;
    tarefasPorDia: Map<ChaveDia, Tarefa[]>;
    feitosPorDia: Map<ChaveDia, Feito[]>;
    drag: ArrastarSoltar;
    onSelectDay: (day: ChaveDia) => void;
    onOpenDay: (day: ChaveDia) => void;
}

interface Evento {
    key: string;
    tom: Tom;
    start?: number;
    name: string;
    title: string;
    tarefa?: Tarefa;
}

const eventosDoDia = (tarefas: Tarefa[], feitos: Feito[], today: ChaveDia): Evento[] =>
    [
        ...tarefas.map((tarefa) => ({
            key: `${tarefa.tipo}-${tarefa.cliente.id}`,
            tom: tomDaTarefa(tarefa, today),
            start: horarioDaTarefa(tarefa)?.start,
            name: tarefa.cliente.name,
            title: tarefa.cliente.followUpNote ?? tarefa.cliente.name,
            tarefa,
        })),
        ...feitos.map(({ cliente, evento }) => {
            const date = new Date(evento.date);
            return {
                key: `feito-${evento.id}`,
                tom: 'feito' as const,
                start: date.getHours() * 60 + date.getMinutes(),
                name: cliente.name,
                title: evento.description,
            };
        }),
    ].toSorted((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity));

export const PlannerMes = ({
    today,
    cursor,
    selected,
    tarefasPorDia,
    feitosPorDia,
    drag,
    onSelectDay,
    onOpenDay,
}: PlannerMesProps) => {
    const month = fromChaveDia(cursor);
    const weeks = semanasDoMes(month.getFullYear(), month.getMonth());

    return (
        <div aria-label="Calendário do mês">
            <WeekDays aria-hidden="true">
                {DIAS.map((day) => (
                    <span key={day}>{day}</span>
                ))}
            </WeekDays>
            <Grid
                role="grid"
                title="Arraste um nome para outro dia para remarcar. Clique duas vezes para abrir o dia."
            >
                {weeks.map((week) => (
                    <div role="row" key={week[0]}>
                        {week.map((day) => {
                            const date = fromChaveDia(day);
                            const tarefas = tarefasPorDia.get(day) ?? [];
                            const feitos = feitosPorDia.get(day) ?? [];
                            const eventos = eventosDoDia(tarefas, feitos, today);
                            const feriado = getFeriado(day);
                            return (
                                <Cell
                                    key={day}
                                    role="gridcell"
                                    tabIndex={0}
                                    aria-selected={selected === day}
                                    aria-label={`${date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}: ${feriado ? `feriado, ${feriado}; ` : ''}${tarefas.length} a fazer, ${feitos.length} feito(s)`}
                                    $outside={date.getMonth() !== month.getMonth()}
                                    $today={day === today}
                                    $selected={selected === day}
                                    $target={drag.isTarget(day)}
                                    onClick={() => onSelectDay(day)}
                                    onDoubleClick={() => onOpenDay(day)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') onOpenDay(day);
                                        if (event.key === ' ') {
                                            event.preventDefault();
                                            onSelectDay(day);
                                        }
                                    }}
                                    {...drag.dropProps(day)}
                                >
                                    <DayNumber>{date.getDate()}</DayNumber>
                                    {feriado && <Feriado title={feriado}>{feriado}</Feriado>}
                                    {eventos.length > POR_DIA ? (
                                        <Contagens
                                            title={contarTons(eventos)
                                                .map(
                                                    ({ tom, total }) =>
                                                        `${total} ${NOME_TOM[tom][total === 1 ? 0 : 1]}`,
                                                )
                                                .join(', ')}
                                        >
                                            {contarTons(eventos).map(({ tom, total }) => (
                                                <span key={tom}>
                                                    <Swatch $tone={tom} aria-hidden="true" />
                                                    {total}
                                                </span>
                                            ))}
                                        </Contagens>
                                    ) : (
                                        eventos.map((evento) => (
                                            <Chip
                                                key={evento.key}
                                                $tone={evento.tom}
                                                $draggable={Boolean(evento.tarefa)}
                                                title={evento.title}
                                                {...(evento.tarefa ? drag.dragProps(evento.tarefa) : {})}
                                            >
                                                {evento.start !== undefined &&
                                                    `${formatClock(evento.start)} - `}
                                                {evento.name}
                                            </Chip>
                                        ))
                                    )}
                                </Cell>
                            );
                        })}
                    </div>
                ))}
            </Grid>
            <Legenda aria-label="Cores do calendário">
                {ORDEM_TONS.map((tom) => (
                    <li key={tom}>
                        <Swatch $tone={tom} aria-hidden="true" />
                        {capitalize(NOME_TOM[tom][0])}
                    </li>
                ))}
            </Legenda>
        </div>
    );
};

import { CalendarPlus, Check } from 'lucide-react';
import { fromChaveDia, getFeriado, semanasDoMes, type ChaveDia } from '../../utils/agenda';
import { horarioDaTarefa, tomDaTarefa, type Feito, type Tarefa } from '../../utils/planner';
import { Button } from '../ui/Button';
import { ListaTarefas, type AcoesTarefa } from './ItensPlanner';
import { Chip, DoneCount, Empty, EmptyAction, Feriado, Panel, SectionTitle } from './Planner.styles';
import { Cell, DayNumber, Grid, Layout, Side, WeekDays } from './PlannerMes.styles';
import type { ArrastarSoltar } from './useArrastarSoltar';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const POR_DIA = 3;

interface PlannerMesProps extends AcoesTarefa {
    today: ChaveDia;
    cursor: ChaveDia;
    selected: ChaveDia;
    tarefasPorDia: Map<ChaveDia, Tarefa[]>;
    feitosPorDia: Map<ChaveDia, Feito[]>;
    drag: ArrastarSoltar;
    onSelectDay: (day: ChaveDia) => void;
    onOpenDay: (day: ChaveDia) => void;
    onCreate: (day: ChaveDia) => void;
}

const pad = (value: number) => String(value).padStart(2, '0');
const inicio = (tarefa: Tarefa) => {
    const range = horarioDaTarefa(tarefa);
    return range && `${pad(Math.floor(range.start / 60))}:${pad(range.start % 60)}`;
};

export const PlannerMes = ({
    today,
    cursor,
    selected,
    tarefasPorDia,
    feitosPorDia,
    drag,
    onSelectDay,
    onOpenDay,
    onCreate,
    ...acoes
}: PlannerMesProps) => {
    const month = fromChaveDia(cursor);
    const weeks = semanasDoMes(month.getFullYear(), month.getMonth());
    const doDia = tarefasPorDia.get(selected) ?? [];
    const feitosDoDia = feitosPorDia.get(selected) ?? [];
    const selectedLabel = fromChaveDia(selected).toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

    return (
        <Layout>
            <Panel aria-label="Calendário do mês">
                <WeekDays aria-hidden="true">
                    {DIAS.map((day) => (
                        <span key={day}>{day}</span>
                    ))}
                </WeekDays>
                <Grid role="grid">
                    {weeks.map((week) => (
                        <div role="row" key={week[0]}>
                            {week.map((day) => {
                                const date = fromChaveDia(day);
                                const tarefas = tarefasPorDia.get(day) ?? [];
                                const feitos = feitosPorDia.get(day)?.length ?? 0;
                                const weekend = date.getDay() === 0 || date.getDay() === 6;
                                const feriado = getFeriado(day);
                                return (
                                    <Cell
                                        key={day}
                                        role="gridcell"
                                        tabIndex={0}
                                        aria-selected={selected === day}
                                        aria-label={`${date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}: ${feriado ? `feriado, ${feriado}; ` : ''}${tarefas.length} a fazer, ${feitos} feito(s)`}
                                        $outside={date.getMonth() !== month.getMonth()}
                                        $weekend={weekend}
                                        $holiday={Boolean(feriado)}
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
                                        <header>
                                            <DayNumber>{date.getDate()}</DayNumber>
                                            {feitos > 0 && (
                                                <DoneCount title={`${feitos} contato(s) feito(s)`}>
                                                    <Check size={12} aria-hidden="true" />
                                                    {feitos}
                                                </DoneCount>
                                            )}
                                        </header>
                                        {feriado && <Feriado title={feriado}>{feriado}</Feriado>}
                                        {tarefas.slice(0, POR_DIA).map((tarefa) => (
                                            <Chip
                                                key={`${tarefa.tipo}-${tarefa.cliente.id}`}
                                                $tom={tomDaTarefa(tarefa, today)}
                                                $draggable
                                                title={tarefa.cliente.followUpNote ?? tarefa.cliente.name}
                                                {...drag.dragProps(tarefa)}
                                            >
                                                {inicio(tarefa) && <b>{inicio(tarefa)} </b>}
                                                {tarefa.cliente.name}
                                            </Chip>
                                        ))}
                                        {tarefas.length > POR_DIA && (
                                            <small>+{tarefas.length - POR_DIA} mais</small>
                                        )}
                                    </Cell>
                                );
                            })}
                        </div>
                    ))}
                </Grid>
                <small>
                    Arraste um nome para outro dia para remarcar. Clique para ver o dia ao lado; clique duas
                    vezes para abrir o dia inteiro.
                </small>
            </Panel>

            <Side>
                <Panel aria-labelledby="month-day-title">
                    <SectionTitle id="month-day-title">
                        {selected === today ? 'Hoje' : selectedLabel} <span>{doDia.length}</span>
                    </SectionTitle>
                    {doDia.length ? (
                        <ListaTarefas tarefas={doDia} today={today} compact {...acoes} />
                    ) : selected < today ? (
                        <Empty>Nada estava marcado para este dia.</Empty>
                    ) : (
                        <EmptyAction>
                            <p>Nada marcado para este dia.</p>
                            <Button $variant="secondary" onClick={() => onCreate(selected)}>
                                <CalendarPlus size={16} aria-hidden="true" />
                                Agendar neste dia
                            </Button>
                        </EmptyAction>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, gap: 8 }}>
                        <DoneCount>
                            <Check size={14} aria-hidden="true" />
                            {feitosDoDia.length} feito(s) neste dia
                        </DoneCount>
                        <Button $variant="secondary" onClick={() => onOpenDay(selected)}>
                            Abrir o dia
                        </Button>
                    </div>
                </Panel>
            </Side>
        </Layout>
    );
};

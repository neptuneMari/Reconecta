import { CalendarPlus } from 'lucide-react';
import { fromChaveDia, getFeriado, type ChaveDia } from '../../utils/agenda';
import { agrupar, type Tarefa } from '../../utils/planner';
import { Button } from '../ui/Button';
import { ListaTarefas, type AcoesTarefa } from './ItensPlanner';
import { EmptyAction, Feriado, Panel } from './Planner.styles';
import { DayGroup } from './PlannerLista.styles';

interface PlannerListaProps extends AcoesTarefa {
    today: ChaveDia;
    tarefas: Tarefa[];
    onOpenDay: (day: ChaveDia) => void;
    onCreate: () => void;
}

const capitalizar = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const PlannerLista = ({ today, tarefas, onOpenDay, onCreate, ...acoes }: PlannerListaProps) => {
    const groups = [...agrupar(tarefas).entries()];

    if (!groups.length)
        return (
            <Panel>
                <EmptyAction>
                    <p>Nenhum retorno pela frente. Quando marcar um, ele aparece aqui.</p>
                    <Button onClick={onCreate}>
                        <CalendarPlus size={16} aria-hidden="true" />
                        Novo agendamento
                    </Button>
                </EmptyAction>
            </Panel>
        );

    return (
        <Panel aria-label="Lista de retornos">
            {groups.map(([day, doDia]) => {
                const date = fromChaveDia(day);
                const feriado = getFeriado(day);
                return (
                    <DayGroup
                        key={day}
                        aria-labelledby={`list-${day}`}
                        $today={day === today}
                        $late={day < today}
                    >
                        <header>
                            <button type="button" id={`list-${day}`} onClick={() => onOpenDay(day)}>
                                <strong>{date.getDate()}</strong>
                                <span>
                                    {day === today
                                        ? 'Hoje'
                                        : capitalizar(date.toLocaleDateString('pt-BR', { weekday: 'long' }))}
                                    <small>
                                        {date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                                        {day < today && ' · atrasado'}
                                    </small>
                                </span>
                            </button>
                            {feriado && <Feriado>{feriado}</Feriado>}
                        </header>
                        <ListaTarefas tarefas={doDia} today={today} {...acoes} />
                    </DayGroup>
                );
            })}
        </Panel>
    );
};

import type { ReactNode } from 'react';
import { AlertTriangle, CalendarPlus, Check, Clock, ListTodo } from 'lucide-react';
import { fromChaveDia, getFeriado, type ChaveDia } from '../../utils/agenda';
import type { Feito, Tarefa } from '../../utils/planner';
import { Button } from '../ui/Button';
import { ListaFeitos, ListaTarefas, type AcoesTarefa } from './ItensPlanner';
import { LinhaDoTempo } from './LinhaDoTempo';
import { Empty, EmptyAction, Panel, SectionTitle } from './Planner.styles';
import { DateTag, Layout, Main, Numbers, TimelineScroll } from './PlannerDia.styles';
import type { ArrastarSoltar } from './useArrastarSoltar';

interface PlannerDiaProps extends AcoesTarefa {
    today: ChaveDia;
    day: ChaveDia;
    tarefas: Tarefa[];
    atrasadas: Tarefa[];
    feitos: Feito[];
    drag: ArrastarSoltar;
    onCreate: (day: ChaveDia, time?: string) => void;
    strip?: ReactNode;
}

export const PlannerDia = ({
    today,
    day,
    tarefas,
    atrasadas,
    feitos,
    drag,
    onCreate,
    strip,
    ...acoes
}: PlannerDiaProps) => {
    const date = fromChaveDia(day);
    const isToday = day === today;
    const isPast = day < today;
    const feriado = getFeriado(day);

    return (
        <>
            {strip}
            <Layout>
                <Main>
                    <DateTag $today={isToday}>
                        <div>
                            <span>{date.toLocaleDateString('pt-BR', { weekday: 'long' })}</span>
                            <strong>{date.getDate()}</strong>
                            <small>
                                {date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                            </small>
                            {feriado && <em>Feriado: {feriado}</em>}
                        </div>
                        <Numbers>
                            <div>
                                <dt>Agendamentos</dt>
                                <dd>{tarefas.length}</dd>
                            </div>
                            <div>
                                <dt>Concluídos</dt>
                                <dd>{feitos.length}</dd>
                            </div>
                            <div>
                                <dt>Atrasados</dt>
                                <dd>{isToday ? atrasadas.length : 0}</dd>
                            </div>
                        </Numbers>
                    </DateTag>

                    {isToday && atrasadas.length > 0 && (
                        <Panel aria-labelledby="late-title">
                            <SectionTitle id="late-title">
                                <AlertTriangle size={16} aria-hidden="true" />
                                Atrasados <span>{atrasadas.length}</span>
                            </SectionTitle>
                            <ListaTarefas tarefas={atrasadas} today={today} {...acoes} />
                        </Panel>
                    )}

                    <Panel aria-labelledby="todo-title">
                        <SectionTitle id="todo-title">
                            <ListTodo size={16} aria-hidden="true" />
                            {isPast ? 'Estava marcado' : 'A fazer'} <span>{tarefas.length}</span>
                        </SectionTitle>
                        {tarefas.length ? (
                            <ListaTarefas tarefas={tarefas} today={today} {...acoes} />
                        ) : isPast ? (
                            <Empty>Nada estava marcado para este dia.</Empty>
                        ) : (
                            <EmptyAction>
                                <p>Dia livre. Que tal adiantar um retorno?</p>
                                <Button $variant="secondary" onClick={() => onCreate(day)}>
                                    <CalendarPlus size={16} aria-hidden="true" />
                                    Agendar neste dia
                                </Button>
                            </EmptyAction>
                        )}
                    </Panel>

                    <Panel aria-labelledby="done-title">
                        <SectionTitle id="done-title">
                            <Check size={16} aria-hidden="true" />
                            Feito neste dia <span>{feitos.length}</span>
                        </SectionTitle>
                        {feitos.length ? (
                            <ListaFeitos feitos={feitos} onOpenCliente={acoes.onOpenCliente} />
                        ) : (
                            <Empty>
                                {day > today
                                    ? 'Os contatos feitos neste dia aparecem aqui.'
                                    : 'Nenhum contato registrado neste dia.'}
                            </Empty>
                        )}
                    </Panel>
                </Main>

                <Panel aria-labelledby="hours-title">
                    <SectionTitle id="hours-title">
                        <Clock size={16} aria-hidden="true" />
                        Linha do tempo
                    </SectionTitle>
                    <TimelineScroll tabIndex={0} aria-label="Rolagem dos horários">
                        <LinhaDoTempo
                            days={[day]}
                            today={today}
                            tarefasPorDia={new Map([[day, tarefas]])}
                            feitosPorDia={new Map([[day, feitos]])}
                            drag={drag}
                            onOpenTarefa={acoes.onReschedule}
                            onOpenCliente={acoes.onOpenCliente}
                            onCreate={onCreate}
                        />
                    </TimelineScroll>
                    {!isPast && (
                        <small>
                            Clique num horário livre para agendar. Arraste um cartão para mudar o horário.
                        </small>
                    )}
                </Panel>
            </Layout>
        </>
    );
};

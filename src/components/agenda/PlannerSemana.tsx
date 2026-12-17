import { Check } from 'lucide-react';
import { fromChaveDia, getFeriado, isFimDeSemana, type ChaveDia } from '../../utils/agenda';
import { diasDaSemana, horarioDaTarefa, tomDaTarefa, type Feito, type Tarefa } from '../../utils/planner';
import { LinhaDoTempo } from './LinhaDoTempo';
import { Chip, DoneCount, Feriado, Panel } from './Planner.styles';
import { AllDay, Head, HeadRow, Scroller, StickyHeader } from './PlannerSemana.styles';
import type { ArrastarSoltar } from './useArrastarSoltar';

const POR_DIA = 4;

interface PlannerSemanaProps {
    today: ChaveDia;
    cursor: ChaveDia;
    tarefasPorDia: Map<ChaveDia, Tarefa[]>;
    feitosPorDia: Map<ChaveDia, Feito[]>;
    drag: ArrastarSoltar;
    onOpenDay: (day: ChaveDia) => void;
    onOpenTarefa: (tarefa: Tarefa) => void;
    onOpenCliente: (id: string) => void;
    onCreate: (day: ChaveDia, time?: string) => void;
}

export const PlannerSemana = ({
    today,
    cursor,
    tarefasPorDia,
    feitosPorDia,
    drag,
    onOpenDay,
    onOpenTarefa,
    onOpenCliente,
    onCreate,
}: PlannerSemanaProps) => {
    const days = diasDaSemana(cursor);

    return (
        <Panel aria-label="Semana">
            <Scroller>
                <StickyHeader>
                    <HeadRow>
                        <span aria-hidden="true" />
                        {days.map((day) => {
                            const date = fromChaveDia(day);
                            const feriado = getFeriado(day);
                            const tarefas = tarefasPorDia.get(day)?.length ?? 0;
                            const feitos = feitosPorDia.get(day)?.length ?? 0;
                            return (
                                <Head
                                    key={day}
                                    type="button"
                                    $today={day === today}
                                    $muted={isFimDeSemana(day) || Boolean(feriado)}
                                    onClick={() => onOpenDay(day)}
                                    aria-label={`Abrir ${date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}`}
                                >
                                    <span>
                                        {date
                                            .toLocaleDateString('pt-BR', { weekday: 'short' })
                                            .replace('.', '')}
                                    </span>
                                    <strong>{date.getDate()}</strong>
                                    <small>
                                        {tarefas ? `${tarefas} a fazer` : 'livre'}
                                        {feitos > 0 && (
                                            <DoneCount>
                                                <Check size={11} aria-hidden="true" />
                                                {feitos}
                                            </DoneCount>
                                        )}
                                    </small>
                                    {feriado && <Feriado>{feriado}</Feriado>}
                                </Head>
                            );
                        })}
                    </HeadRow>

                    <HeadRow>
                        <AllDay as="span" $label>
                            Sem horário
                        </AllDay>
                        {days.map((day) => {
                            const semHorario = (tarefasPorDia.get(day) ?? []).filter(
                                (tarefa) => !horarioDaTarefa(tarefa),
                            );
                            return (
                                <AllDay key={day} $target={drag.isTarget(day)} {...drag.dropProps(day)}>
                                    {semHorario.slice(0, POR_DIA).map((tarefa) => (
                                        <Chip
                                            key={`${tarefa.tipo}-${tarefa.cliente.id}`}
                                            $tone={tomDaTarefa(tarefa, today)}
                                            $draggable
                                            role="button"
                                            tabIndex={0}
                                            title={tarefa.cliente.followUpNote ?? tarefa.cliente.name}
                                            onClick={() => onOpenTarefa(tarefa)}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Enter') onOpenTarefa(tarefa);
                                            }}
                                            {...drag.dragProps(tarefa)}
                                        >
                                            {tarefa.cliente.name}
                                        </Chip>
                                    ))}
                                    {semHorario.length > POR_DIA && (
                                        <button type="button" onClick={() => onOpenDay(day)}>
                                            +{semHorario.length - POR_DIA} mais
                                        </button>
                                    )}
                                </AllDay>
                            );
                        })}
                    </HeadRow>
                </StickyHeader>

                <LinhaDoTempo
                    onOpenDay={onOpenDay}
                    days={days}
                    today={today}
                    tarefasPorDia={tarefasPorDia}
                    feitosPorDia={feitosPorDia}
                    drag={drag}
                    onOpenTarefa={onOpenTarefa}
                    onOpenCliente={onOpenCliente}
                    onCreate={onCreate}
                />
            </Scroller>
        </Panel>
    );
};

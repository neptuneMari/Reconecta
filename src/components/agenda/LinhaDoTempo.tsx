import { useMemo } from 'react';
import { useAgora } from '../../hooks/useAgora';
import { Check, Mail, MessageCircle, Phone } from 'lucide-react';
import type { CanalRetorno } from '../../types/cliente';
import { getFeriado, isFimDeSemana, type ChaveDia } from '../../utils/agenda';
import {
    distribuirBlocos,
    horarioDaTarefa,
    minutosDoDia,
    tomDaTarefa,
    type Feito,
    type Tarefa,
} from '../../utils/planner';
import { Block, DayColumn, Gutter, NowLine, Slot, Timeline } from './LinhaDoTempo.styles';
import type { ArrastarSoltar } from './useArrastarSoltar';
import { formatClock, twoDigits } from '../../utils/format';

const ALTURA_HORA = 72;
const DURACAO_FEITO = 20;

const CANAL_ICON: Record<CanalRetorno, typeof Mail> = {
    whatsapp: MessageCircle,
    ligacao: Phone,
    email: Mail,
};

type Item = { kind: 'tarefa'; tarefa: Tarefa } | { kind: 'feito'; feito: Feito };

interface LinhaDoTempoProps {
    days: ChaveDia[];
    today: ChaveDia;
    tarefasPorDia: Map<ChaveDia, Tarefa[]>;
    feitosPorDia?: Map<ChaveDia, Feito[]>;
    drag: ArrastarSoltar;
    onOpenTarefa: (tarefa: Tarefa) => void;
    onOpenCliente: (id: string) => void;
    onOpenDay?: (day: ChaveDia) => void;
    onCreate: (day: ChaveDia, time: string) => void;
}

export const LinhaDoTempo = ({
    days,
    today,
    tarefasPorDia,
    feitosPorDia,
    drag,
    onOpenTarefa,
    onOpenCliente,
    onCreate,
    onOpenDay,
}: LinhaDoTempoProps) => {
    const now = useAgora();
    const nowMinutes = minutosDoDia(now);

    const itensPorDia = useMemo(
        () =>
            new Map(
                days.map((day) => {
                    const tarefas = (tarefasPorDia.get(day) ?? []).flatMap((tarefa) => {
                        const range = horarioDaTarefa(tarefa);
                        return range ? [{ item: { kind: 'tarefa', tarefa } as Item, ...range }] : [];
                    });
                    const feitos = (feitosPorDia?.get(day) ?? []).map((feito) => {
                        const start = minutosDoDia(new Date(feito.evento.date));
                        return { item: { kind: 'feito', feito } as Item, start, end: start + DURACAO_FEITO };
                    });
                    return [day, distribuirBlocos([...tarefas, ...feitos])] as const;
                }),
            ),
        [days, tarefasPorDia, feitosPorDia],
    );
    const first = 0;
    const last = 24;
    const hours = Array.from({ length: last - first }, (_, index) => first + index);
    const top = (minutes: number) => ((minutes - first * 60) / 60) * ALTURA_HORA;

    return (
        <>
            <Timeline
                $days={days.length}
                style={{ height: hours.length * ALTURA_HORA }}
                role="group"
                aria-label="Horários"
            >
                <Gutter aria-hidden="true">
                    {hours.map((hour) => (
                        <span key={hour} style={{ top: top(hour * 60) }}>
                            {twoDigits(hour)}:00
                        </span>
                    ))}
                </Gutter>

                {days.map((day) => {
                    const feriado = getFeriado(day);
                    return (
                        <DayColumn
                            key={day}
                            $weekend={isFimDeSemana(day)}
                            $holiday={Boolean(feriado)}
                            title={feriado}
                        >
                            {hours.map((hour) => {
                                const time = `${twoDigits(hour)}:00`;
                                const past = day < today || (day === today && (hour + 1) * 60 <= nowMinutes);
                                return (
                                    <Slot
                                        key={hour}
                                        type="button"
                                        style={{ top: top(hour * 60), height: ALTURA_HORA }}
                                        $past={past}
                                        $target={drag.isTarget(day, time)}
                                        disabled={past}
                                        aria-label={`Agendar ${day.split('-').reverse().join('/')} às ${time}`}
                                        onClick={() => onCreate(day, time)}
                                        {...drag.dropProps(day, time)}
                                    />
                                );
                            })}

                            {itensPorDia.get(day)?.map(({ item, start, end, column, columns }) => {
                                if (start < first * 60 || start >= last * 60) return null;
                                if (columns > 2 && days.length > 1) {
                                    if (column !== 0) return null;
                                    return (
                                        <Block
                                            key={`group-${start}`}
                                            type="button"
                                            $tone={
                                                item.kind === 'feito'
                                                    ? 'feito'
                                                    : tomDaTarefa(item.tarefa, today)
                                            }
                                            $compact
                                            style={{ top: top(start) + 1, height: 28, left: 3, right: 3 }}
                                            onClick={() => onOpenDay?.(day)}
                                            title="Abrir dia para ver todos os registros"
                                        >
                                            {formatClock(start)} · {columns} simultâneos
                                        </Block>
                                    );
                                }
                                const style = {
                                    top: top(start) + 1,
                                    height: Math.max(top(Math.min(end, last * 60)) - top(start) - 2, 22),
                                    left: `calc(${(column / columns) * 100}% + 2px)`,
                                    width: `calc(${100 / columns}% - 4px)`,
                                };
                                if (item.kind === 'feito') {
                                    const { cliente, evento } = item.feito;
                                    return (
                                        <Block
                                            key={evento.id}
                                            type="button"
                                            $tone="feito"
                                            $compact
                                            style={style}
                                            title={`${cliente.name}: ${evento.description}`}
                                            onClick={() => onOpenCliente(cliente.id)}
                                        >
                                            <Check size={12} aria-hidden="true" />
                                            <span>
                                                {formatClock(start)} {cliente.name}
                                            </span>
                                        </Block>
                                    );
                                }
                                const { tarefa } = item;
                                const Icon =
                                    tarefa.cliente.followUpChannel &&
                                    CANAL_ICON[tarefa.cliente.followUpChannel];
                                return (
                                    <Block
                                        key={tarefa.cliente.id}
                                        type="button"
                                        $tone={tomDaTarefa(tarefa, today)}
                                        $compact={days.length > 1 || end - start < 30}
                                        style={style}
                                        title={[
                                            `${formatClock(start)}–${formatClock(end)}`,
                                            tarefa.cliente.name,
                                            tarefa.cliente.followUpNote,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        onClick={() => onOpenTarefa(tarefa)}
                                        {...drag.dragProps(tarefa)}
                                    >
                                        <small>
                                            {days.length > 1
                                                ? formatClock(start)
                                                : `${formatClock(start)}–${formatClock(end)}`}
                                        </small>
                                        <strong>
                                            {Icon && <Icon size={12} aria-hidden="true" />}
                                            {tarefa.cliente.name}
                                        </strong>
                                    </Block>
                                );
                            })}

                            {day === today && nowMinutes >= first * 60 && nowMinutes <= last * 60 && (
                                <NowLine
                                    style={{ top: top(nowMinutes) }}
                                    aria-label={`Agora, ${formatClock(nowMinutes)}`}
                                    data-time={formatClock(nowMinutes)}
                                />
                            )}
                        </DayColumn>
                    );
                })}
            </Timeline>
        </>
    );
};

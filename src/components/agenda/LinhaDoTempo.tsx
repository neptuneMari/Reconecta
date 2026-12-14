import { useEffect, useState } from 'react';
import { Check, Mail, MessageCircle, Phone } from 'lucide-react';
import type { CanalRetorno } from '../../types/cliente';
import { getFeriado, isFimDeSemana, type ChaveDia } from '../../utils/agenda';
import {
    distribuirBlocos,
    faixaDeHoras,
    horarioDaTarefa,
    minutosDoDia,
    tomDaTarefa,
    type Feito,
    type Tarefa,
} from '../../utils/planner';
import { Block, DayColumn, Gutter, NowLine, Slot, Timeline } from './LinhaDoTempo.styles';
import type { ArrastarSoltar } from './useArrastarSoltar';

const ALTURA_HORA = 52;
const DURACAO_FEITO = 20;

const CANAL_ICON: Record<CanalRetorno, typeof Mail> = {
    whatsapp: MessageCircle,
    ligacao: Phone,
    email: Mail,
};

const pad = (value: number) => String(value).padStart(2, '0');
const horario = (total: number) => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;

const useAgora = () => {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 60_000);
        return () => window.clearInterval(timer);
    }, []);
    return now;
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
}: LinhaDoTempoProps) => {
    const now = useAgora();
    const nowMinutes = minutosDoDia(now);

    const itensPorDia = new Map(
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
    );
    const { first, last } = faixaDeHoras([...itensPorDia.values()].flat());
    const hours = Array.from({ length: last - first }, (_, index) => first + index);
    const top = (minutes: number) => ((minutes - first * 60) / 60) * ALTURA_HORA;

    return (
        <Timeline
            $days={days.length}
            style={{ height: hours.length * ALTURA_HORA }}
            role="group"
            aria-label="Horários"
        >
            <Gutter aria-hidden="true">
                {hours.map((hour) => (
                    <span key={hour} style={{ top: top(hour * 60) }}>
                        {pad(hour)}:00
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
                            const time = `${pad(hour)}:00`;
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
                            const style = {
                                top: top(start) + 1,
                                height: Math.max(top(end) - top(start) - 2, 22),
                                left: `calc(${(column / columns) * 100}% + 2px)`,
                                width: `calc(${100 / columns}% - 4px)`,
                            };
                            if (item.kind === 'feito') {
                                const { cliente, evento } = item.feito;
                                return (
                                    <Block
                                        key={evento.id}
                                        type="button"
                                        $tom="feito"
                                        $compact
                                        style={style}
                                        title={`${cliente.name}: ${evento.description}`}
                                        onClick={() => onOpenCliente(cliente.id)}
                                    >
                                        <Check size={12} aria-hidden="true" />
                                        <span>
                                            {horario(start)} {cliente.name}
                                        </span>
                                    </Block>
                                );
                            }
                            const { tarefa } = item;
                            const Icon =
                                tarefa.cliente.followUpChannel && CANAL_ICON[tarefa.cliente.followUpChannel];
                            return (
                                <Block
                                    key={tarefa.cliente.id}
                                    type="button"
                                    $tom={tomDaTarefa(tarefa, today)}
                                    $compact={end - start < 45}
                                    style={style}
                                    title={[
                                        `${horario(start)}–${horario(end)}`,
                                        tarefa.cliente.name,
                                        tarefa.cliente.followUpNote,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    onClick={() => onOpenTarefa(tarefa)}
                                    {...drag.dragProps(tarefa)}
                                >
                                    <small>
                                        {end - start < 45
                                            ? horario(start)
                                            : `${horario(start)}–${horario(end)}`}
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
                                aria-label={`Agora, ${horario(nowMinutes)}`}
                            />
                        )}
                    </DayColumn>
                );
            })}
        </Timeline>
    );
};

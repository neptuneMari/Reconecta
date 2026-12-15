import {
    CalendarClock,
    CalendarSync,
    ExternalLink,
    CircleCheck,
    Hourglass,
    Mail,
    MessageCircle,
    Phone,
    Send,
} from 'lucide-react';
import {
    agendamentoDoCliente,
    CANAL_RETORNO_LABEL,
    descreverDistancia,
    descreverHorario,
    OPCOES_ADIAR,
    diasEntre,
    fromChaveDia,
    toChaveDia,
    type ChaveDia,
} from '../../utils/agenda';
import {
    canalParaContatar,
    situacaoDaTarefa,
    tomDaTarefa,
    type Feito,
    type Tarefa,
} from '../../utils/planner';
import { EventIcon } from '../ui/EventIcon';
import { Button } from '../ui/Button';
import { Adiar, DoneRow, List, TaskActions, TaskCard } from './Planner.styles';

const BOTAO_CONTATO = {
    ligacao: { label: 'Ligar', icon: Phone, variant: 'primary' },
    whatsapp: { label: 'WhatsApp', icon: MessageCircle, variant: 'whatsapp' },
    email: { label: 'E-mail', icon: Mail, variant: 'primary' },
    todos: { label: 'Contatar', icon: Send, variant: 'whatsapp' },
} as const;

const descreverTarefa = (tarefa: Tarefa, today: ChaveDia): string => {
    if (tarefa.tipo === 'agendado') {
        const agendamento = agendamentoDoCliente(tarefa.cliente);
        return [
            agendamento && descreverHorario(agendamento),
            tarefa.dia < today
                ? `Agendado · ${descreverDistancia(tarefa.dia, fromChaveDia(today))}`
                : 'Retorno agendado',
            agendamento?.channel && `por ${CANAL_RETORNO_LABEL[agendamento.channel]}`,
            tarefa.dia >= today && situacaoDaTarefa(tarefa, today),
        ]
            .filter(Boolean)
            .join(' · ');
    }
    const lastProposal = tarefa.cliente.history.findLast(
        ({ type }) => type === 'whatsapp' || type === 'email',
    );
    const days = lastProposal ? diasEntre(toChaveDia(new Date(lastProposal.date)), today) : 0;
    return `Sem resposta${days > 0 ? ` há ${days} dias` : ''} · retorno previsto`;
};

export interface AcoesTarefa {
    onOpenCliente: (id: string) => void;
    onContact: (tarefa: Tarefa) => void;
    onReschedule: (tarefa: Tarefa) => void;
    onPostpone: (tarefa: Tarefa, days: number) => void;
    onConfirm: (tarefa: Tarefa, confirmado: boolean) => void;
    onCancel: (tarefa: Tarefa) => void;
}

interface ListaTarefasProps extends AcoesTarefa {
    tarefas: Tarefa[];
    today: ChaveDia;
    compact?: boolean;
}

export const ListaTarefas = ({
    tarefas,
    today,
    compact = false,
    onOpenCliente,
    onContact,
    onReschedule,
    onPostpone,
    onConfirm,
}: ListaTarefasProps) => (
    <List>
        {tarefas.map((tarefa) => {
            const tom = tomDaTarefa(tarefa, today);
            const Icon = tarefa.tipo === 'previsto' ? Hourglass : CalendarClock;
            const contato = BOTAO_CONTATO[canalParaContatar(tarefa.cliente) ?? 'todos'];
            const ContatoIcon = contato.icon;
            return (
                <TaskCard key={`${tarefa.tipo}-${tarefa.cliente.id}`} $tone={tom}>
                    <header>
                        <Icon size={16} aria-hidden="true" />
                        <div>
                            <strong>{tarefa.cliente.name}</strong>
                            <small>{descreverTarefa(tarefa, today)}</small>
                        </div>
                    </header>
                    {tarefa.cliente.followUpNote && <p>“{tarefa.cliente.followUpNote}”</p>}
                    <TaskActions>
                        {tarefa.dia <= today && (
                            <Adiar role="group" aria-label={`Adiar o retorno de ${tarefa.cliente.name}`}>
                                Adiar:
                                {OPCOES_ADIAR.map(({ id, label, days }) => (
                                    <Button
                                        key={id}
                                        $variant="ghost"
                                        onClick={() => onPostpone(tarefa, days)}
                                    >
                                        {id === 'semana' ? '+1 semana' : label}
                                    </Button>
                                ))}
                            </Adiar>
                        )}
                        {!compact && (
                            <Button $variant="ghost" onClick={() => onOpenCliente(tarefa.cliente.id)}>
                                <ExternalLink size={14} aria-hidden="true" />
                                Ficha
                            </Button>
                        )}
                        {tarefa.tipo === 'agendado' &&
                            tarefa.dia >= today &&
                            !tarefa.cliente.followUpConfirmado && (
                                <Button $variant="ghost" onClick={() => onConfirm(tarefa, true)}>
                                    <CircleCheck size={14} aria-hidden="true" />
                                    Confirmou
                                </Button>
                            )}
                        <Button $variant="ghost" onClick={() => onReschedule(tarefa)}>
                            <CalendarSync size={14} aria-hidden="true" />
                            {tarefa.tipo === 'agendado' ? 'Remarcar' : 'Agendar'}
                        </Button>
                        <Button $variant={contato.variant} onClick={() => onContact(tarefa)}>
                            <ContatoIcon size={14} aria-hidden="true" />
                            {contato.label}
                        </Button>
                    </TaskActions>
                </TaskCard>
            );
        })}
    </List>
);

export const ListaFeitos = ({
    feitos,
    onOpenCliente,
}: {
    feitos: Feito[];
    onOpenCliente: (id: string) => void;
}) => (
    <List>
        {feitos.map(({ cliente, evento }) => (
            <DoneRow key={evento.id}>
                <EventIcon type={evento.type} size={14} />
                <div>
                    <strong>
                        <button
                            type="button"
                            onClick={() => onOpenCliente(cliente.id)}
                            style={{ all: 'unset', cursor: 'pointer', fontWeight: 700 }}
                        >
                            {cliente.name}
                        </button>
                    </strong>
                    <span>{evento.description}</span>
                </div>
                <time dateTime={evento.date}>
                    {new Date(evento.date).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </time>
            </DoneRow>
        ))}
    </List>
);

import { createPortal } from 'react-dom';
import { useMemo, useState, type ReactNode } from 'react';
import {
    DndContext,
    useDraggable,
    useDroppable,
    DragOverlay,
    pointerWithin,
    rectIntersection,
    type CollisionDetection,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    Mail,
    MessageCircle,
    PhoneOff,
    CalendarClock,
    ChevronRight,
    GripVertical,
    UserRound,
} from 'lucide-react';
import {
    CONTATO_DEPOIS,
    type Agendamento,
    type RespostaCliente,
    type CanalContato,
    type Cliente,
} from '../../types/cliente';
import { DialogoAgendarRetorno } from './DialogoAgendarRetorno';
import { formatShortDateTime } from '../../utils/format';
import { COLUNAS_QUADRO, canMoveTo, getColunaQuadro, type ColunaQuadro } from '../../utils/indicadores';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { Avatar } from '../ui/Avatar';
import { theme } from '../../styles/theme';
import {
    Board,
    Column,
    Card,
    Hint,
    More,
    CardHeading,
    CardMeta,
    Channel,
    ReturnLabel,
} from './QuadroClientes.styles';

const detectColumn: CollisionDetection = (args) =>
    args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);

const CHANNEL_ICONS: Record<CanalContato, typeof Mail> = {
    WhatsApp: MessageCircle,
    'E-mail': Mail,
    Nenhum: PhoneOff,
};

interface QuadroClientesProps {
    clientes: Cliente[];
    todosClientes?: Cliente[];
    onSelect: (id: string) => void;
    onSetResponse: (id: string, response: RespostaCliente, specialist?: string) => void;
    onSchedule: (id: string, agendamento?: Agendamento) => void;
}

export const QuadroClientes = ({
    clientes,
    todosClientes = clientes,
    onSelect,
    onSetResponse,
    onSchedule,
}: QuadroClientesProps) => {
    const [dragged, setDragged] = useState<Cliente>();
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor),
    );
    const [encaminhando, setEncaminhando] = useState<Cliente>();
    const [especialista, setEspecialista] = useState('');
    const [agendando, setAgendando] = useState<Cliente>();

    const columns = useMemo(() => {
        const groups = new Map<ColunaQuadro, Cliente[]>(COLUNAS_QUADRO.map(({ id }) => [id, []]));
        clientes.forEach((cliente) => {
            const column = getColunaQuadro(cliente);
            if (column) groups.get(column)?.push(cliente);
        });
        return groups;
    }, [clientes]);

    const handleDrop = ({ active, over }: DragEndEvent) => {
        const cliente = clientes.find((c) => c.id === active.id);
        const column = COLUNAS_QUADRO.find((c) => c.id === over?.id)?.id;
        if (cliente && column && column !== 'Pendente' && canMoveTo(cliente, column)) {
            if (column === CONTATO_DEPOIS) setAgendando(cliente);
            else if (column === 'Encaminhado ao especialista') {
                setEspecialista(cliente.specialist ?? '');
                setEncaminhando(cliente);
            } else onSetResponse(cliente.id, column);
        }
        setDragged(undefined);
    };

    return (
        <>
            <Hint>
                Arraste o cartão para mover entre etapas ou clique para abrir a ficha. Clientes sem proposta
                precisam ser contatados primeiro.
            </Hint>
            <DndContext
                collisionDetection={detectColumn}
                sensors={sensors}
                onDragStart={({ active }) => setDragged(clientes.find((c) => c.id === active.id))}
                onDragCancel={() => setDragged(undefined)}
                onDragEnd={handleDrop}
            >
                <Board>
                    {COLUNAS_QUADRO.map(({ id, title }) => {
                        const items = columns.get(id) ?? [];
                        const canDrop = !dragged || canMoveTo(dragged, id) || getColunaQuadro(dragged) === id;

                        return (
                            <DropColumn key={id} id={id} title={title} count={items.length} canDrop={canDrop}>
                                <h3>
                                    <span className="stage-dot" /> {title}{' '}
                                    <span className="stage-count">{items.length}</span>
                                </h3>
                                {items.length === 0 && <More>Nenhum cliente nesta etapa</More>}
                                {items.map((cliente) => {
                                    const Icon = CHANNEL_ICONS[cliente.channel];
                                    return (
                                        <DragCard
                                            key={cliente.id}
                                            id={cliente.id}
                                            name={cliente.name}
                                            onSelect={() => onSelect(cliente.id)}
                                        >
                                            <CardHeading>
                                                <Avatar name={cliente.name} size={32} />
                                                <strong>{cliente.name}</strong>
                                                <ChevronRight size={15} aria-hidden="true" />
                                            </CardHeading>
                                            <CardMeta>
                                                <Channel $channel={cliente.channel}>
                                                    <Icon size={14} aria-hidden="true" />
                                                    {cliente.channel === 'Nenhum'
                                                        ? 'Ainda sem contato'
                                                        : cliente.channel}
                                                </Channel>
                                            </CardMeta>
                                            {cliente.nextFollowUpAt && (
                                                <ReturnLabel>
                                                    <CalendarClock size={14} aria-hidden="true" /> Retorno:{' '}
                                                    {formatShortDateTime(cliente.nextFollowUpAt)}
                                                </ReturnLabel>
                                            )}
                                            {(cliente.specialist || cliente.responsible) && (
                                                <small>
                                                    <UserRound size={14} aria-hidden="true" />{' '}
                                                    {cliente.specialist || cliente.responsible}
                                                </small>
                                            )}
                                            <small className="updated">
                                                Atualizado {formatShortDateTime(cliente.updatedAt)}
                                            </small>
                                        </DragCard>
                                    );
                                })}
                            </DropColumn>
                        );
                    })}
                </Board>
                {createPortal(
                    <DragOverlay dropAnimation={null}>
                        {dragged && (
                            <Card>
                                <div className="open-client">
                                    <CardHeading>
                                        <Avatar name={dragged.name} size={32} />
                                        <strong>{dragged.name}</strong>
                                    </CardHeading>
                                </div>
                            </Card>
                        )}
                    </DragOverlay>,
                    document.body,
                )}
            </DndContext>
            {encaminhando && (
                <Modal title="Registrar encaminhamento" onClose={() => setEncaminhando(undefined)}>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            const atual = todosClientes.find((c) => c.id === encaminhando.id);
                            if (atual && canMoveTo(atual, 'Encaminhado ao especialista'))
                                onSetResponse(atual.id, 'Encaminhado ao especialista', especialista.trim());
                            setEncaminhando(undefined);
                        }}
                    >
                        <p>
                            Registrar encaminhamento de {encaminhando.name}. O envio é realizado fora do
                            sistema.
                        </p>
                        <TextField
                            label="Especialista (opcional)"
                            value={especialista}
                            onChange={(event) => setEspecialista(event.target.value)}
                        />
                        <Button type="submit">Registrar encaminhamento</Button>
                    </form>
                </Modal>
            )}
            {agendando && (
                <DialogoAgendarRetorno
                    cliente={agendando}
                    clientes={todosClientes}
                    allowNoDate
                    onCancel={() => setAgendando(undefined)}
                    onConfirm={(id, agendamento) => {
                        const atual = todosClientes.find((c) => c.id === id);
                        if (atual && canMoveTo(atual, CONTATO_DEPOIS)) {
                            onSetResponse(id, CONTATO_DEPOIS);
                            if (agendamento) onSchedule(id, agendamento);
                        }
                        setAgendando(undefined);
                    }}
                />
            )}
        </>
    );
};

function DropColumn({
    id,
    title,
    count,
    canDrop,
    children,
}: {
    id: ColunaQuadro;
    title: string;
    count: number;
    canDrop: boolean;
    children: ReactNode;
}) {
    const { setNodeRef, isOver } = useDroppable({ id, disabled: !canDrop });
    const tone = id === 'Pendente' ? theme.status.Pendente : theme.response[id];
    return (
        <Column
            $tone={tone}
            ref={setNodeRef}
            aria-label={`${title}: ${count}`}
            $isTarget={isOver && canDrop}
            $canDrop={canDrop}
        >
            {children}
        </Column>
    );
}
function DragCard({
    id,
    name,
    onSelect,
    children,
}: {
    id: string;
    name: string;
    onSelect: () => void;
    children: ReactNode;
}) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id });
    return (
        <Card ref={setNodeRef} style={{ opacity: isDragging ? 0.35 : undefined }}>
            <button
                type="button"
                className="open-client"
                {...attributes}
                {...listeners}
                aria-label={`Abrir ficha ou mover ${name} entre etapas`}
                onClick={onSelect}
            >
                <GripVertical size={16} className="drag-handle" />
                {children}
            </button>
        </Card>
    );
}

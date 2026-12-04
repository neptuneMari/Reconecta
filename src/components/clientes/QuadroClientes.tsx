import { useMemo, useState, type DragEvent } from 'react';
import { Mail, MessageCircle, PhoneOff } from 'lucide-react';
import type { RespostaCliente, CanalContato, Cliente } from '../../types/cliente';
import { formatShortDateTime } from '../../utils/format';
import { COLUNAS_QUADRO, canMoveTo, getColunaQuadro, type ColunaQuadro } from '../../utils/indicadores';
import { Board, Column, Card, More, Hint } from './QuadroClientes.styles';

const CARDS_PER_COLUMN = 40;

const CHANNEL_ICONS: Record<CanalContato, typeof Mail> = {
    WhatsApp: MessageCircle,
    'E-mail': Mail,
    Nenhum: PhoneOff,
};

interface QuadroClientesProps {
    clientes: Cliente[];
    onSelect: (id: string) => void;
    onSetResponse: (id: string, response: RespostaCliente) => void;
}

export const QuadroClientes = ({ clientes, onSelect, onSetResponse }: QuadroClientesProps) => {
    const [dragged, setDragged] = useState<Cliente>();
    const [target, setTarget] = useState<ColunaQuadro>();

    const columns = useMemo(() => {
        const groups = new Map<ColunaQuadro, Cliente[]>(COLUNAS_QUADRO.map(({ id }) => [id, []]));
        clientes.forEach((cliente) => {
            const column = getColunaQuadro(cliente);
            if (column) groups.get(column)?.push(cliente);
        });
        return groups;
    }, [clientes]);

    const finishDrag = () => {
        setDragged(undefined);
        setTarget(undefined);
    };

    const handleDrop = (column: ColunaQuadro) => (event: DragEvent) => {
        event.preventDefault();
        if (dragged && column !== 'Pendente' && canMoveTo(dragged, column)) onSetResponse(dragged.id, column);
        finishDrag();
    };

    return (
        <>
            <Hint>Arraste o cartão para mudar a resposta. Clique para abrir.</Hint>
            <Board>
                {COLUNAS_QUADRO.map(({ id, title }) => {
                    const items = columns.get(id) ?? [];
                    const canDrop = !dragged || canMoveTo(dragged, id) || getColunaQuadro(dragged) === id;

                    return (
                        <Column
                            key={id}
                            aria-label={`${title}: ${items.length}`}
                            $isTarget={target === id && Boolean(dragged && canMoveTo(dragged, id))}
                            $canDrop={canDrop}
                            onDragOver={(event) => {
                                if (!dragged || !canMoveTo(dragged, id)) return;
                                event.preventDefault();
                                setTarget(id);
                            }}
                            onDragLeave={() => setTarget((current) => (current === id ? undefined : current))}
                            onDrop={handleDrop(id)}
                        >
                            <h3>
                                {title} <span>{items.length}</span>
                            </h3>
                            {items.slice(0, CARDS_PER_COLUMN).map((cliente) => {
                                const Icon = CHANNEL_ICONS[cliente.channel];
                                return (
                                    <Card
                                        key={cliente.id}
                                        draggable
                                        onDragStart={(event) => {
                                            event.dataTransfer.effectAllowed = 'move';
                                            event.dataTransfer.setData('text/plain', cliente.id);
                                            setDragged(cliente);
                                        }}
                                        onDragEnd={finishDrag}
                                        onClick={() => onSelect(cliente.id)}
                                    >
                                        <strong>{cliente.name}</strong>
                                        <small>
                                            <Icon size={14} aria-hidden="true" />
                                            {cliente.channel === 'Nenhum'
                                                ? 'Ainda sem contato'
                                                : cliente.channel}
                                            {' · '}
                                            {formatShortDateTime(cliente.updatedAt)}
                                        </small>
                                    </Card>
                                );
                            })}
                            {items.length > CARDS_PER_COLUMN && (
                                <More>e mais {items.length - CARDS_PER_COLUMN} na lista</More>
                            )}
                        </Column>
                    );
                })}
            </Board>
        </>
    );
};

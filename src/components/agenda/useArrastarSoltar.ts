import { useState, type DragEvent } from 'react';
import type { ChaveDia } from '../../utils/agenda';
import type { Tarefa } from '../../utils/planner';

/**
 * Arrastar uma tarefa para outro dia (hoje ou adiante) remarca o retorno.
 * Soltar num horário da linha do tempo marca também a hora; soltar no dia mantém a hora que já tinha.
 */
export const useArrastarSoltar = (
    today: ChaveDia,
    onMove: (tarefa: Tarefa, day: ChaveDia, time?: string) => void,
) => {
    const [dragged, setDragged] = useState<Tarefa>();
    const [target, setTarget] = useState<string>();

    const finish = () => {
        setDragged(undefined);
        setTarget(undefined);
    };

    const keyOf = (day: ChaveDia, time?: string) => `${day}|${time ?? ''}`;
    const canDrop = (day: ChaveDia, time?: string) =>
        Boolean(dragged) && day >= today && (Boolean(time) || day !== dragged?.dia);

    return {
        isDragging: Boolean(dragged),
        isTarget: (day: ChaveDia, time?: string) => target === keyOf(day, time) && canDrop(day, time),
        dragProps: (tarefa: Tarefa) => ({
            draggable: true,
            onDragStart: (event: DragEvent) => {
                event.stopPropagation();
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', tarefa.cliente.id);
                setDragged(tarefa);
            },
            onDragEnd: finish,
        }),
        dropProps: (day: ChaveDia, time?: string) => ({
            onDragOver: (event: DragEvent) => {
                if (!canDrop(day, time)) return;
                event.preventDefault();
                event.stopPropagation();
                setTarget(keyOf(day, time));
            },
            onDragLeave: () => setTarget((current) => (current === keyOf(day, time) ? undefined : current)),
            onDrop: (event: DragEvent) => {
                event.preventDefault();
                event.stopPropagation();
                if (dragged && canDrop(day, time)) onMove(dragged, day, time);
                finish();
            },
        }),
    };
};

export type ArrastarSoltar = ReturnType<typeof useArrastarSoltar>;

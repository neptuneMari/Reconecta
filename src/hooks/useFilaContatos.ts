import { useState } from 'react';
import type { Cliente } from '../types/cliente';
import { getFilaRetornos, type RegrasRetorno } from '../utils/retornos';
import { getFilaPendentes } from '../utils/clientes';
import type { FlowPrefill } from './useFluxoContato';

export type TipoFila = 'pending' | 'followUp';

interface EstadoFila {
    kind: TipoFila;
    currentId: string;
    passedIds: ReadonlySet<string>;
}

interface FilaConcluida {
    kind: TipoFila;
    count: number;
}

export const useFilaContatos = (
    clientes: Cliente[],
    rules: RegrasRetorno,
    onOpen: (prefill?: FlowPrefill) => void,
) => {
    const [queue, setQueue] = useState<EstadoFila | null>(null);
    const [finished, setFinished] = useState<FilaConcluida | null>(null);

    const listFor = (kind: TipoFila, passedIds: ReadonlySet<string>) =>
        kind === 'pending'
            ? getFilaPendentes(clientes, passedIds)
            : getFilaRetornos(clientes, rules, passedIds);

    const goTo = (kind: TipoFila, passedIds: ReadonlySet<string>) => {
        const [next] = listFor(kind, passedIds);
        setQueue(next ? { kind, currentId: next.id, passedIds } : null);
        setFinished(next ? null : { kind, count: passedIds.size });
        onOpen(next && { name: next.name, phone: next.phone, email: next.email });
    };

    const passed = new Set(queue ? [...queue.passedIds, queue.currentId] : []);
    const remaining = queue ? listFor(queue.kind, passed).length : 0;

    return {
        queue,
        finished,
        remaining,
        current: queue && clientes.find(({ id }) => id === queue.currentId),
        position: passed.size,
        total: passed.size + remaining,
        start: (kind: TipoFila) => goTo(kind, new Set()),
        advance: () => queue && goTo(queue.kind, passed),
        stop: () => {
            setQueue(null);
            setFinished(null);
        },
        closeFinished: () => setFinished(null),
    };
};

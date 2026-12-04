import { useCallback, useState } from 'react';
import type { TentativaContato, Cliente } from '../types/cliente';

export interface TentativaRegistrada {
    id: number;
    attempt: TentativaContato;
    previous?: Cliente;
}

export const useUndoToasts = () => {
    const [clienteExcluido, setClienteExcluido] = useState<Cliente | null>(null);
    const [registered, setRegistered] = useState<TentativaRegistrada | null>(null);

    const showDeleted = (cliente: Cliente | null) => {
        setRegistered(null);
        setClienteExcluido(cliente);
    };

    const showRegistered = (attempt: TentativaContato, previous?: Cliente) => {
        setClienteExcluido(null);
        setRegistered({ id: Date.now(), attempt, previous });
    };

    const closeDeleted = useCallback(() => setClienteExcluido(null), []);
    const closeRegistered = useCallback(() => setRegistered(null), []);

    return { clienteExcluido, registered, showDeleted, showRegistered, closeDeleted, closeRegistered };
};

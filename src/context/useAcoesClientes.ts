import { createContext, useContext } from 'react';
import type { EdicaoCliente } from '../hooks/useClientes';
import type { Cliente, RespostaCliente, ResultadoLigacao } from '../types/cliente';

/** Tudo o que dá para fazer com um cliente a partir da lista, do quadro ou da ficha. */
export interface AcoesClientes {
    contact: (cliente: Cliente) => void;
    edit: (id: string, changes: EdicaoCliente) => void;
    setResponse: (id: string, response: RespostaCliente, specialist?: string) => void;
    setResponseMany: (ids: string[], response: RespostaCliente) => void;
    registerCall: (id: string, resultado: ResultadoLigacao) => void;
    optOut: (id: string) => void;
    optOutMany: (ids: string[]) => void;
    remove: (id: string) => void;
}

export const AcoesClientesContext = createContext<AcoesClientes | null>(null);

export const useAcoesClientes = (): AcoesClientes => {
    const context = useContext(AcoesClientesContext);
    if (!context) throw new Error('useAcoesClientes precisa estar dentro de <AcoesClientesContext.Provider>');
    return context;
};

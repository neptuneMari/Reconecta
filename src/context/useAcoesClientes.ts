import { createContext, useContext } from 'react';
import type { EdicaoCliente } from '../hooks/useClientes';
import type { Agendamento, Cliente, RespostaCliente, ResultadoLigacao } from '../types/cliente';

export interface AcoesClientes {
    contact: (cliente: Cliente) => void;
    edit: (id: string, changes: EdicaoCliente) => void;
    setResponse: (id: string, response: RespostaCliente, specialist?: string) => void;
    setResponseMany: (ids: string[], response: RespostaCliente) => void;
    agendarRetorno: (id: string, agendamento?: Agendamento) => void;
    clientes: Cliente[];
    registerCall: (id: string, resultado: ResultadoLigacao) => void;
    optOut: (id: string) => void;
    optOutMany: (ids: string[]) => void;
    disqualify: (id: string) => void;
    remove: (id: string) => void;
}

export const AcoesClientesContext = createContext<AcoesClientes | null>(null);

export const useAcoesClientes = (): AcoesClientes => {
    const context = useContext(AcoesClientesContext);
    if (!context) throw new Error('useAcoesClientes precisa estar dentro de <AcoesClientesContext.Provider>');
    return context;
};

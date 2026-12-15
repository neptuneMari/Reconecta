import { isRespostaDoCliente, type Cliente } from '../types/cliente';
import { isAtrasado } from './agenda';
import { temTag } from './tags';

export type FiltroRetorno = 'todos' | 'marcado' | 'atrasado' | 'sem';
export type FiltroRespondeu = 'todos' | 'respondeu' | 'nunca';

export interface FiltrosAvancados {
    tag?: string;
    retorno: FiltroRetorno;
    respondeu: FiltroRespondeu;
}

export const AVANCADOS_VAZIO: FiltrosAvancados = { retorno: 'todos', respondeu: 'todos' };

export const OPCOES_RETORNO: Record<FiltroRetorno, string> = {
    todos: 'Qualquer',
    marcado: 'Com retorno marcado',
    atrasado: 'Retorno atrasado',
    sem: 'Sem retorno marcado',
};

export const OPCOES_RESPONDEU: Record<FiltroRespondeu, string> = {
    todos: 'Qualquer',
    respondeu: 'Já respondeu',
    nunca: 'Nunca respondeu',
};

export const contarAvancados = ({ tag, retorno, respondeu }: FiltrosAvancados): number =>
    [Boolean(tag), retorno !== 'todos', respondeu !== 'todos'].filter(Boolean).length;

export const combinaAvancados = (
    cliente: Cliente,
    { tag, retorno, respondeu }: FiltrosAvancados,
    now: Date = new Date(),
): boolean => {
    if (tag && !temTag(cliente, tag)) return false;
    if (retorno === 'marcado' && !cliente.nextFollowUpAt) return false;
    if (retorno === 'sem' && cliente.nextFollowUpAt) return false;
    if (retorno === 'atrasado' && !isAtrasado(cliente, now)) return false;
    const jaRespondeu = cliente.history.some(isRespostaDoCliente);
    if (respondeu === 'respondeu' && !jaRespondeu) return false;
    if (respondeu === 'nunca' && jaRespondeu) return false;
    return true;
};

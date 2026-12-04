import {
    RESPOSTAS_CLIENTE,
    STATUS_CONTATO,
    type RespostaCliente,
    type CanalContato,
    type Cliente,
} from '../types/cliente';

export type FiltroClientes = 'Todos' | Cliente['status'] | RespostaCliente;
export type SortOption = 'recent' | 'name';
export type FiltroCanal = CanalContato | 'Todos';
export type FiltroResposta = RespostaCliente | 'Todas';

export const STATUS_FILTERS: FiltroClientes[] = ['Todos', ...STATUS_CONTATO];

const RESPONSE_FILTERS = new Set<FiltroClientes>(RESPOSTAS_CLIENTE);

export const isResponseFilter = (filter: FiltroClientes): filter is RespostaCliente =>
    RESPONSE_FILTERS.has(filter);

export const matchesFilter = (cliente: Cliente, filter: FiltroClientes): boolean =>
    filter === 'Todos' || (isResponseFilter(filter) ? cliente.response : cliente.status) === filter;

export const countByStatusFilter = (clientes: Cliente[]): Record<string, number> =>
    Object.fromEntries(
        STATUS_FILTERS.map((filter) => [
            filter,
            clientes.filter((cliente) => matchesFilter(cliente, filter)).length,
        ]),
    );

interface ListOptions {
    statusFilter: FiltroClientes;
    responseFilter: FiltroResposta;
    channel: FiltroCanal;
    sort: SortOption;
}

const SORTERS: Record<SortOption, (a: Cliente, b: Cliente) => number> = {
    name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
    recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
};

export const filterAndSortClientes = (
    clientes: Cliente[],
    { statusFilter, responseFilter, channel, sort }: ListOptions,
): Cliente[] =>
    clientes
        .filter(
            (cliente) =>
                matchesFilter(cliente, statusFilter) &&
                (responseFilter === 'Todas' || cliente.response === responseFilter) &&
                (channel === 'Todos' || cliente.channel === channel),
        )
        .toSorted(SORTERS[sort]);

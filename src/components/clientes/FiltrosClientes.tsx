import { RESPOSTAS_CLIENTE } from '../../types/cliente';
import {
    STATUS_FILTERS,
    type FiltroCanal,
    type FiltroClientes,
    type FiltroResposta,
    type SortOption,
} from '../../utils/filtrosClientes';
import { Chip, FilterGroup, Filters, SelectFilters, SortSelect } from './FiltrosClientes.styles';

const SORT_OPTIONS: Record<SortOption, string> = {
    recent: 'Atualização recente',
    name: 'Nome A-Z',
};

const CHANNEL_OPTIONS: Record<FiltroCanal, string> = {
    Todos: 'Todos os canais',
    WhatsApp: 'WhatsApp',
    'E-mail': 'E-mail',
    Nenhum: 'Sem canal',
};

interface FiltrosClientesProps {
    statusFilter: FiltroClientes;
    counts: Record<string, number>;
    sort: SortOption;
    channel: FiltroCanal;
    responseFilter: FiltroResposta;
    onStatusChange: (filter: FiltroClientes) => void;
    onSortChange: (sort: SortOption) => void;
    onChannelChange: (channel: FiltroCanal) => void;
    onResponseChange: (response: FiltroResposta) => void;
}

export const FiltrosClientes = ({
    statusFilter,
    counts,
    sort,
    channel,
    responseFilter,
    onStatusChange,
    onSortChange,
    onChannelChange,
    onResponseChange,
}: FiltrosClientesProps) => (
    <Filters>
        <FilterGroup role="group" aria-label="Filtrar por status">
            <span>Status</span>
            {STATUS_FILTERS.map((item) => (
                <Chip
                    key={item}
                    $active={statusFilter === item}
                    aria-pressed={statusFilter === item}
                    onClick={() => onStatusChange(item)}
                >
                    {item} <small>{counts[item]}</small>
                </Chip>
            ))}
        </FilterGroup>
        <SelectFilters>
            <FilterGroup role="group" aria-label="Ordenar lista">
                <span>Ordenar</span>
                <SortSelect
                    aria-label="Ordenar clientes"
                    value={sort}
                    onChange={({ target }) => onSortChange(target.value as SortOption)}
                >
                    {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </SortSelect>
            </FilterGroup>
            <FilterGroup role="group" aria-label="Filtrar por canal">
                <span>Canal</span>
                <SortSelect
                    aria-label="Filtrar por canal"
                    value={channel}
                    onChange={({ target }) => onChannelChange(target.value as FiltroCanal)}
                >
                    {Object.entries(CHANNEL_OPTIONS).map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </SortSelect>
            </FilterGroup>
            <FilterGroup role="group" aria-label="Filtrar por resposta">
                <span>Resposta</span>
                <SortSelect
                    aria-label="Filtrar por resposta do cliente"
                    value={responseFilter}
                    onChange={({ target }) => onResponseChange(target.value as FiltroResposta)}
                >
                    <option value="Todas">Todas as respostas</option>
                    {RESPOSTAS_CLIENTE.map((response) => (
                        <option key={response} value={response}>
                            {response}
                        </option>
                    ))}
                </SortSelect>
            </FilterGroup>
        </SelectFilters>
    </Filters>
);

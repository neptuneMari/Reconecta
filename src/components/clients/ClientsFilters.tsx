import { CLIENT_RESPONSES } from '../../types/contact';
import {
    STATUS_FILTERS,
    type ChannelFilter,
    type ClientsFilter,
    type ResponseFilter,
    type SortOption,
} from '../../utils/clientFilters';
import { Chip, FilterGroup, Filters, SelectFilters, SortSelect } from './ClientsFilters.styles';

const SORT_OPTIONS: Record<SortOption, string> = {
    recent: 'Atualização recente',
    name: 'Nome A-Z',
};

const CHANNEL_OPTIONS: Record<ChannelFilter, string> = {
    Todos: 'Todos os canais',
    WhatsApp: 'WhatsApp',
    'E-mail': 'E-mail',
    Nenhum: 'Sem canal',
};

interface ClientsFiltersProps {
    statusFilter: ClientsFilter;
    counts: Record<string, number>;
    sort: SortOption;
    channel: ChannelFilter;
    responseFilter: ResponseFilter;
    onStatusChange: (filter: ClientsFilter) => void;
    onSortChange: (sort: SortOption) => void;
    onChannelChange: (channel: ChannelFilter) => void;
    onResponseChange: (response: ResponseFilter) => void;
}

export const ClientsFilters = ({
    statusFilter,
    counts,
    sort,
    channel,
    responseFilter,
    onStatusChange,
    onSortChange,
    onChannelChange,
    onResponseChange,
}: ClientsFiltersProps) => (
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
                    onChange={({ target }) => onChannelChange(target.value as ChannelFilter)}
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
                    onChange={({ target }) => onResponseChange(target.value as ResponseFilter)}
                >
                    <option value="Todas">Todas as respostas</option>
                    {CLIENT_RESPONSES.map((response) => (
                        <option key={response} value={response}>
                            {response}
                        </option>
                    ))}
                </SortSelect>
            </FilterGroup>
        </SelectFilters>
    </Filters>
);

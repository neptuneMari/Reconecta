import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Filter, FilterX, KanbanSquare, List, Search } from 'lucide-react';
import { RESPOSTAS_CLIENTE } from '../../types/cliente';
import { PERIODOS, type FiltroRapido, type Periodo } from '../../utils/indicadoresClientes';
import {
    contarAvancados,
    OPCOES_RESPONDEU,
    OPCOES_RETORNO,
    type FiltroRespondeu,
    type FiltroRetorno,
    type FiltrosAvancados,
} from '../../utils/filtrosAvancados';
import {
    STATUS_FILTERS,
    type FiltroCanal,
    type FiltroClientes,
    type SortOption,
} from '../../utils/filtrosClientes';
import {
    Barra,
    Busca,
    BotaoFiltros,
    Campo,
    Pilula,
    Popover,
    Rapidos,
    Selo,
    Visao,
} from './FiltrosClientes.styles';

const CANAIS: Record<FiltroCanal, string> = {
    Todos: 'Todos',
    WhatsApp: 'WhatsApp',
    'E-mail': 'E-mail',
    Nenhum: 'Sem canal',
};

const RAPIDOS: { id: FiltroRapido; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'ativos', label: 'Ativos' },
    { id: 'inativos', label: 'Inativos' },
];

export type VisaoClientes = 'lista' | 'quadro';

interface FiltrosClientesProps {
    rapido: FiltroRapido;
    counts: Record<FiltroRapido, number>;
    channel: FiltroCanal;
    status: FiltroClientes;
    periodo: Periodo;
    busca: string;
    sort: SortOption;
    view: VisaoClientes;
    avancados: FiltrosAvancados;
    tags: string[];
    onAvancadosChange: (avancados: FiltrosAvancados) => void;
    onRapidoChange: (rapido: FiltroRapido) => void;
    onChannelChange: (channel: FiltroCanal) => void;
    onStatusChange: (status: FiltroClientes) => void;
    onPeriodoChange: (periodo: Periodo) => void;
    onBuscaChange: (busca: string) => void;
    onSortChange: (sort: SortOption) => void;
    onViewChange: (view: VisaoClientes) => void;
    onClear: () => void;
}

export const FiltrosClientes = ({
    rapido,
    counts,
    channel,
    status,
    periodo,
    busca,
    sort,
    view,
    avancados,
    tags,
    onAvancadosChange,
    onRapidoChange,
    onChannelChange,
    onStatusChange,
    onPeriodoChange,
    onBuscaChange,
    onSortChange,
    onViewChange,
    onClear,
}: FiltrosClientesProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const ativos =
        [
            rapido !== 'todos',
            channel !== 'Todos',
            status !== 'Todos',
            periodo !== 'todos',
            Boolean(busca.trim()),
        ].filter(Boolean).length + contarAvancados(avancados);
    const mudar = (parcial: Partial<FiltrosAvancados>) => onAvancadosChange({ ...avancados, ...parcial });

    useEffect(() => {
        if (!isOpen) return;
        const handleClick = (event: MouseEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    return (
        <Barra>
            <Rapidos role="group" aria-label="Filtros rápidos">
                <span>Filtros rápidos:</span>
                {RAPIDOS.map(({ id, label }) => (
                    <Pilula
                        key={id}
                        type="button"
                        $active={rapido === id}
                        aria-pressed={rapido === id}
                        onClick={() => onRapidoChange(id)}
                    >
                        {label} ({counts[id].toLocaleString('pt-BR')})
                    </Pilula>
                ))}
            </Rapidos>

            <Campo>
                <span>Canal:</span>
                <select
                    aria-label="Filtrar por canal"
                    value={channel}
                    onChange={({ target }) => onChannelChange(target.value as FiltroCanal)}
                >
                    {Object.entries(CANAIS).map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
            </Campo>

            <Campo>
                <span>Status:</span>
                <select
                    aria-label="Filtrar por status"
                    value={status}
                    onChange={({ target }) => onStatusChange(target.value as FiltroClientes)}
                >
                    <option value="Todos">Todos</option>
                    <optgroup label="Contato">
                        {STATUS_FILTERS.filter((item) => item !== 'Todos').map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </optgroup>
                    <optgroup label="Resposta">
                        {RESPOSTAS_CLIENTE.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </optgroup>
                </select>
            </Campo>

            <Campo $largo>
                <span>Período:</span>
                <CalendarDays size={16} aria-hidden="true" />
                <select
                    aria-label="Filtrar pelo período do último contato"
                    value={periodo}
                    onChange={({ target }) => onPeriodoChange(target.value as Periodo)}
                >
                    {Object.entries(PERIODOS).map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
            </Campo>

            <Busca>
                <Search size={18} aria-hidden="true" />
                <input
                    type="search"
                    placeholder="Buscar cliente..."
                    aria-label="Buscar cliente"
                    value={busca}
                    onChange={({ target }) => onBuscaChange(target.value)}
                />
            </Busca>

            <div ref={wrapperRef} style={{ position: 'relative' }}>
                <BotaoFiltros
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen((open) => !open)}
                >
                    <Filter size={18} aria-hidden="true" />
                    Filtros
                    {ativos > 0 && <Selo aria-label={`${ativos} filtro(s) ativo(s)`}>{ativos}</Selo>}
                </BotaoFiltros>
                {isOpen && (
                    <Popover role="dialog" aria-label="Mais opções da lista">
                        <strong>Filtros avançados</strong>
                        <label>
                            Tag
                            <select
                                value={avancados.tag ?? ''}
                                onChange={({ target }) => mudar({ tag: target.value || undefined })}
                                disabled={tags.length === 0}
                            >
                                <option value="">{tags.length ? 'Qualquer' : 'Nenhuma tag criada'}</option>
                                {tags.map((tag) => (
                                    <option key={tag} value={tag}>
                                        {tag}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Retorno
                            <select
                                value={avancados.retorno}
                                onChange={({ target }) => mudar({ retorno: target.value as FiltroRetorno })}
                            >
                                {Object.entries(OPCOES_RETORNO).map(([id, label]) => (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Respostas
                            <select
                                value={avancados.respondeu}
                                onChange={({ target }) =>
                                    mudar({ respondeu: target.value as FiltroRespondeu })
                                }
                            >
                                {Object.entries(OPCOES_RESPONDEU).map(([id, label]) => (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <hr />
                        <label>
                            Ordenar por
                            <select
                                value={sort}
                                onChange={({ target }) => onSortChange(target.value as SortOption)}
                            >
                                <option value="recent">Atualização recente</option>
                                <option value="name">Nome A-Z</option>
                            </select>
                        </label>
                        <div>
                            Exibir como
                            <Visao role="group" aria-label="Forma de exibir os clientes">
                                <button
                                    type="button"
                                    aria-pressed={view === 'lista'}
                                    onClick={() => onViewChange('lista')}
                                >
                                    <List size={15} aria-hidden="true" /> Lista
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={view === 'quadro'}
                                    onClick={() => onViewChange('quadro')}
                                >
                                    <KanbanSquare size={15} aria-hidden="true" /> Quadro
                                </button>
                            </Visao>
                        </div>
                        <button
                            type="button"
                            disabled={ativos === 0}
                            onClick={() => {
                                onClear();
                                setIsOpen(false);
                            }}
                        >
                            <FilterX size={16} aria-hidden="true" />
                            Limpar filtros
                        </button>
                    </Popover>
                )}
            </div>
        </Barra>
    );
};

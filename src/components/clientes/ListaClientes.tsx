import { useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { ItemListaClientes } from './ItemListaClientes';
import { Button } from '../ui/Button';
import { Table, Head, List, Empty, Paginacao } from './ListaClientes.styles';

export const PAGE_SIZE = 50;

interface ListaClientesProps {
    clientes: Cliente[];
    emptyMessage: string;
    emptyHint?: string;
    emptyAction?: ReactNode;
    selectedId?: string;
    selectedIds?: ReadonlySet<string>;
    onSelect?: (id: string) => void;
    onToggle?: (id: string) => void;
    onToggleAll?: (ids: string[], checked: boolean) => void;
    onContact?: (cliente: Cliente) => void;
}

export const ListaClientes = ({
    clientes,
    emptyMessage,
    emptyHint,
    emptyAction,
    selectedId,
    selectedIds = new Set(),
    onSelect,
    onToggle,
    onToggleAll,
    onContact,
}: ListaClientesProps) => {
    const [page, setPage] = useState(0);
    const tableRef = useRef<HTMLDivElement>(null);

    if (clientes.length === 0)
        return (
            <Empty role="status">
                <SearchX aria-hidden="true" />
                <p>{emptyMessage}</p>
                {emptyHint && <small>{emptyHint}</small>}
                {emptyAction}
            </Empty>
        );

    const pages = Math.ceil(clientes.length / PAGE_SIZE);
    // Se um filtro encolheu a lista, fica na última página que ainda existe.
    const current = Math.min(page, pages - 1);
    const start = current * PAGE_SIZE;
    const shown = clientes.slice(start, start + PAGE_SIZE);
    const goTo = (next: number) => {
        setPage(next);
        tableRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
    };
    const allShownSelected = shown.length > 0 && shown.every(({ id }) => selectedIds.has(id));

    return (
        <Table ref={tableRef}>
            <Head>
                {onToggleAll ? (
                    <label>
                        <input
                            type="checkbox"
                            aria-label="Selecionar clientes visíveis"
                            checked={allShownSelected}
                            onChange={({ target }) =>
                                onToggleAll(
                                    shown.map(({ id }) => id),
                                    target.checked,
                                )
                            }
                        />
                    </label>
                ) : (
                    <span />
                )}
                <span>Cliente</span>
                <span>Canal</span>
                <span>Status</span>
                <span>Resposta</span>
                <span>Atualizado</span>
                <span className="sr-only">Ações</span>
            </Head>
            <List>
                {shown.map((cliente) => (
                    <ItemListaClientes
                        key={cliente.id}
                        cliente={cliente}
                        isSelected={cliente.id === selectedId}
                        isChecked={selectedIds.has(cliente.id)}
                        onSelect={onSelect}
                        onToggle={onToggle}
                        onContact={onContact}
                    />
                ))}
            </List>
            <Paginacao>
                <span role="status">
                    {pages > 1
                        ? `${(start + 1).toLocaleString('pt-BR')}–${(start + shown.length).toLocaleString('pt-BR')} de ${clientes.length.toLocaleString('pt-BR')} clientes`
                        : `${clientes.length.toLocaleString('pt-BR')} ${clientes.length === 1 ? 'cliente' : 'clientes'}`}
                </span>
                {pages > 1 && (
                    <nav aria-label="Páginas da lista">
                        <Button
                            $variant="secondary"
                            onClick={() => goTo(current - 1)}
                            disabled={current === 0}
                            aria-label="Página anterior"
                        >
                            <ChevronLeft size={16} aria-hidden="true" />
                            Anterior
                        </Button>
                        <span>
                            Página {current + 1} de {pages}
                        </span>
                        <Button
                            $variant="secondary"
                            onClick={() => goTo(current + 1)}
                            disabled={current === pages - 1}
                            aria-label="Próxima página"
                        >
                            Próxima
                            <ChevronRight size={16} aria-hidden="true" />
                        </Button>
                    </nav>
                )}
            </Paginacao>
        </Table>
    );
};

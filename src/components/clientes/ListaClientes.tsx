import { useState } from 'react';
import { ChevronDown, SearchX } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { ItemListaClientes } from './ItemListaClientes';
import { Button } from '../ui/Button';
import { Table, Head, List, Empty, More } from './ListaClientes.styles';

export const PAGE_SIZE = 50;

interface ListaClientesProps {
    clientes: Cliente[];
    emptyMessage: string;
    emptyHint?: string;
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
    selectedId,
    selectedIds = new Set(),
    onSelect,
    onToggle,
    onToggleAll,
    onContact,
}: ListaClientesProps) => {
    const [limit, setLimit] = useState(PAGE_SIZE);

    if (clientes.length === 0)
        return (
            <Empty role="status">
                <SearchX aria-hidden="true" />
                <p>{emptyMessage}</p>
                {emptyHint && <small>{emptyHint}</small>}
            </Empty>
        );

    const shown = clientes.slice(0, limit);
    const remaining = clientes.length - shown.length;
    const allShownSelected = shown.length > 0 && shown.every(({ id }) => selectedIds.has(id));

    return (
        <Table>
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
                <span />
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
            {remaining > 0 && (
                <More>
                    <span role="status">
                        Mostrando {shown.length.toLocaleString('pt-BR')} de{' '}
                        {clientes.length.toLocaleString('pt-BR')}
                    </span>
                    <Button $variant="secondary" onClick={() => setLimit((value) => value + PAGE_SIZE)}>
                        <ChevronDown size={16} aria-hidden="true" />
                        Mostrar mais {Math.min(PAGE_SIZE, remaining)}
                    </Button>
                </More>
            )}
        </Table>
    );
};

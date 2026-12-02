import { useState } from 'react';
import { ChevronDown, SearchX } from 'lucide-react';
import type { ContactRecord } from '../../types/contact';
import { ContactListItem } from './ContactListItem';
import { Button } from '../ui/Button';
import { Table, Head, List, Empty, More } from './ContactList.styles';

export const PAGE_SIZE = 50;

interface ContactListProps {
    records: ContactRecord[];
    emptyMessage: string;
    emptyHint?: string;
    selectedId?: string;
    selectedIds?: ReadonlySet<string>;
    onSelect?: (id: string) => void;
    onToggle?: (id: string) => void;
    onToggleAll?: (ids: string[], checked: boolean) => void;
    onContact?: (record: ContactRecord) => void;
}

export const ContactList = ({
    records,
    emptyMessage,
    emptyHint,
    selectedId,
    selectedIds = new Set(),
    onSelect,
    onToggle,
    onToggleAll,
    onContact,
}: ContactListProps) => {
    const [limit, setLimit] = useState(PAGE_SIZE);

    if (records.length === 0)
        return (
            <Empty role="status">
                <SearchX aria-hidden="true" />
                <p>{emptyMessage}</p>
                {emptyHint && <small>{emptyHint}</small>}
            </Empty>
        );

    const shown = records.slice(0, limit);
    const remaining = records.length - shown.length;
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
                {shown.map((record) => (
                    <ContactListItem
                        key={record.id}
                        record={record}
                        isSelected={record.id === selectedId}
                        isChecked={selectedIds.has(record.id)}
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
                        {records.length.toLocaleString('pt-BR')}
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

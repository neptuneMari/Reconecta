import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Search, UserRound, Plus, Moon } from 'lucide-react';
import { KeyboardShortcut } from '../ui/KeyboardShortcut';
import { Modal } from '../ui/Modal';
import { PAGINAS, VIEWS, type AppView } from './navegacao';
import type { Cliente } from '../../types/cliente';
import { useTema } from '../../styles/aparencia';
const List = styled.div`
    display: grid;
    gap: 4px;
    max-height: 55vh;
    overflow: auto;
    button {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: inherit;
        text-align: left;
        cursor: pointer;
    }
    button:hover,
    button[aria-selected='true'] {
        background: ${({ theme }) => theme.colors.background};
    }
    small {
        margin-left: auto;
        color: ${({ theme }) => theme.colors.muted};
    }
`;
const SearchBox = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    input {
        width: 100%;
        padding: 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        background: transparent;
        color: inherit;
    }
`;
const normalize = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
export function CommandPalette({
    clientes,
    onNavigate,
    onClient,
    onNew,
    onClose,
}: {
    clientes: Cliente[];
    onNavigate: (view: AppView) => void;
    onClient: (id: string) => void;
    onNew: () => void;
    onClose: () => void;
}) {
    const [query, setQuery] = useState('');
    const [index, setIndex] = useState(0);
    const [, toggleTheme] = useTema();
    const q = normalize(query.trim());
    const commands = useMemo(
        () =>
            [
                ...VIEWS.map((v) => ({
                    id: v,
                    label: PAGINAS[v].label,
                    group: 'Página',
                    Icon: PAGINAS[v].icon,
                    run: () => onNavigate(v),
                })),
                { id: 'new', label: 'Cadastrar cliente', group: 'Ação', Icon: Plus, run: onNew },
                { id: 'theme', label: 'Alternar tema', group: 'Preferência', Icon: Moon, run: toggleTheme },
                ...(q
                    ? clientes
                          .filter((c) =>
                              normalize([c.name, c.email, c.phone].filter(Boolean).join(' ')).includes(q),
                          )
                          .slice(0, 12)
                          .map((c) => ({
                              id: 'client-' + c.id,
                              label: c.name,
                              group: 'Cliente',
                              Icon: UserRound,
                              run: () => onClient(c.id),
                          }))
                    : []),
            ].filter((c) => c.group === 'Cliente' || normalize(c.label).includes(q)),
        [clientes, q, onNavigate, onClient, onNew, toggleTheme],
    );
    const active = Math.min(index, Math.max(0, commands.length - 1));
    useEffect(() => {
        document.getElementById(`command-option-${active}`)?.scrollIntoView({ block: 'nearest' });
    }, [active, q]);
    const run = (i: number) => {
        const command = commands[i];
        if (command) {
            onClose();
            command.run();
        }
    };
    return (
        <Modal title="Busca rápida" onClose={onClose}>
            <SearchBox>
                <Search size={20} aria-hidden="true" />
                <input
                    autoFocus
                    role="combobox"
                    aria-expanded={true}
                    aria-autocomplete="list"
                    aria-controls="command-results"
                    aria-activedescendant={commands.length ? `command-option-${active}` : undefined}
                    aria-label="Buscar comandos e clientes"
                    placeholder="Buscar páginas, clientes ou ações…"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIndex(0);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                            e.preventDefault();
                            setIndex(
                                Math.max(
                                    0,
                                    Math.min(commands.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1)),
                                ),
                            );
                        }
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            run(active);
                        }
                    }}
                />
            </SearchBox>
            <List id="command-results" role="listbox" aria-label="Resultados">
                {commands.map(({ id, label, group, Icon }, i) => (
                    <button
                        type="button"
                        id={`command-option-${i}`}
                        key={id}
                        tabIndex={-1}
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setIndex(i)}
                        onClick={() => run(i)}
                    >
                        <Icon size={18} aria-hidden="true" />
                        <span>{label}</span>
                        <small>{group}</small>
                    </button>
                ))}
                {!commands.length && <p>Nenhum resultado. Tente outro termo.</p>}
            </List>
            <small>
                <KeyboardShortcut>↑</KeyboardShortcut> <KeyboardShortcut>↓</KeyboardShortcut> Navegar ·{' '}
                <KeyboardShortcut>Enter</KeyboardShortcut> Selecionar ·{' '}
                <KeyboardShortcut>Esc</KeyboardShortcut> Fechar
            </small>
        </Modal>
    );
}

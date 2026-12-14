import { useContext, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CalendarPlus, FileText, MoreHorizontal, Trash2 } from 'lucide-react';
import { AcoesClientesContext } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import { DialogoAgendarRetorno } from './DialogoAgendarRetorno';
import { Menu, MenuButton, MenuItem, Wrapper } from './MenuLinha.styles';

interface MenuLinhaProps {
    cliente: Cliente;
    onOpenFicha?: (id: string) => void;
}

const podeAgendar = ({ status, response }: Cliente) =>
    status !== 'Não deseja contato' && status !== 'Lead não qualificado' && response !== 'Não interessado';

export const MenuLinha = ({ cliente, onOpenFicha }: MenuLinhaProps) => {
    const acoes = useContext(AcoesClientesContext);
    const [isOpen, setIsOpen] = useState(false);
    const [isScheduling, setIsScheduling] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
        const handleClick = (event: MouseEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [isOpen]);

    if (!acoes) return null;

    const close = () => {
        setIsOpen(false);
        buttonRef.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            close();
            return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        const items = [
            ...(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ??
                []),
        ];
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
    };

    const run = (action: () => void) => {
        setIsOpen(false);
        action();
    };

    return (
        <Wrapper ref={wrapperRef}>
            <MenuButton
                ref={buttonRef}
                type="button"
                aria-label={`Mais ações para ${cliente.name}`}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                title="Mais ações"
                onClick={() => setIsOpen((open) => !open)}
            >
                <MoreHorizontal size={18} aria-hidden="true" />
            </MenuButton>

            {isOpen && (
                <Menu
                    ref={menuRef}
                    role="menu"
                    aria-label={`Ações para ${cliente.name}`}
                    onKeyDown={handleKeyDown}
                >
                    {onOpenFicha && (
                        <MenuItem
                            type="button"
                            role="menuitem"
                            onClick={() => run(() => onOpenFicha(cliente.id))}
                        >
                            <FileText size={16} aria-hidden="true" />
                            Abrir ficha
                        </MenuItem>
                    )}
                    <MenuItem
                        type="button"
                        role="menuitem"
                        disabled={!podeAgendar(cliente)}
                        title={podeAgendar(cliente) ? undefined : 'Este cliente não recebe retorno'}
                        onClick={() => run(() => setIsScheduling(true))}
                    >
                        <CalendarPlus size={16} aria-hidden="true" />
                        {cliente.nextFollowUpAt ? 'Remarcar retorno' : 'Agendar retorno'}
                    </MenuItem>
                    <MenuItem
                        type="button"
                        role="menuitem"
                        $danger
                        onClick={() => run(() => acoes.remove(cliente.id))}
                    >
                        <Trash2 size={16} aria-hidden="true" />
                        Excluir
                    </MenuItem>
                </Menu>
            )}

            {isScheduling && (
                <DialogoAgendarRetorno
                    cliente={cliente}
                    onConfirm={(id, agendamento) => {
                        acoes.agendarRetorno(id, agendamento);
                        setIsScheduling(false);
                    }}
                    onCancel={() => setIsScheduling(false)}
                />
            )}
        </Wrapper>
    );
};

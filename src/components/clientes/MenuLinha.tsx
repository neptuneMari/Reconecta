import { Tooltip } from '../ui/Tooltip';
import { createPortal } from 'react-dom';
import { useContext, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { CalendarPlus, FileText, MoreHorizontal, Pencil, Send, Trash2, Unlock } from 'lucide-react';
import { AcoesClientesContext } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import { DialogoAgendarRetorno } from './DialogoAgendarRetorno';
import { Menu, MenuButton, MenuItem, Wrapper } from './MenuLinha.styles';
import { podeAgendar } from '../../utils/agenda';

interface MenuLinhaProps {
    cliente: Cliente;
    onEdit?: (id: string) => void;
    onOpenFicha?: (id: string) => void;
    onContact?: (cliente: Cliente) => void;
}

export const MenuLinha = ({ cliente, onOpenFicha, onContact, onEdit }: MenuLinhaProps) => {
    const acoes = useContext(AcoesClientesContext);
    const [posicao, setPosicao] = useState<CSSProperties>();
    const isOpen = Boolean(posicao);
    const setIsOpen = (open: boolean) => {
        const rect = buttonRef.current?.getBoundingClientRect();
        if (!open || !rect) return setPosicao(undefined);
        const acima = rect.bottom + 280 > window.innerHeight;
        setPosicao({
            position: 'fixed',
            right: window.innerWidth - rect.right,
            ...(acima
                ? { top: 'auto', bottom: window.innerHeight - rect.top + 4 }
                : { top: rect.bottom + 4 }),
        });
    };
    const [isScheduling, setIsScheduling] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
        const handleClick = (event: MouseEvent) => {
            if (
                !wrapperRef.current?.contains(event.target as Node) &&
                !menuRef.current?.contains(event.target as Node)
            )
                setIsOpen(false);
        };
        const close = () => setPosicao(undefined);
        document.addEventListener('mousedown', handleClick);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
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
        if (event.key === 'Tab') {
            close();
            return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const items = [
            ...Array.from(
                menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ??
                    [],
            ),
        ];
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        if (!items.length) return;
        if (event.key === 'Home' || event.key === 'End') {
            items[event.key === 'Home' ? 0 : items.length - 1]?.focus();
            return;
        }
        const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
    };

    const run = (action: () => void) => {
        setIsOpen(false);
        action();
    };

    return (
        <Wrapper ref={wrapperRef}>
            <Tooltip label="Mais ações">
                <MenuButton
                    ref={buttonRef}
                    type="button"
                    aria-label={`Mais ações para ${cliente.name}`}
                    aria-haspopup="menu"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <MoreHorizontal size={18} aria-hidden="true" />
                </MenuButton>
            </Tooltip>

            {isOpen &&
                createPortal(
                    <Menu
                        ref={menuRef}
                        role="menu"
                        style={posicao}
                        aria-label={`Ações para ${cliente.name}`}
                        onKeyDown={handleKeyDown}
                    >
                        {cliente.status === 'Não deseja contato' ? (
                            <MenuItem
                                type="button"
                                role="menuitem"
                                title="Use só se o cliente pediu para voltar a receber mensagens"
                                onClick={() => run(() => acoes.optIn(cliente.id))}
                            >
                                <Unlock size={16} aria-hidden="true" />
                                Desbloquear contato
                            </MenuItem>
                        ) : (
                            onContact && (
                                <MenuItem
                                    type="button"
                                    role="menuitem"
                                    onClick={() => run(() => onContact(cliente))}
                                >
                                    <Send size={16} aria-hidden="true" />
                                    Contatar
                                </MenuItem>
                            )
                        )}
                        {onEdit && (
                            <MenuItem
                                type="button"
                                role="menuitem"
                                onClick={() => run(() => onEdit(cliente.id))}
                            >
                                <Pencil size={16} aria-hidden="true" />
                                Editar cadastro
                            </MenuItem>
                        )}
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
                    </Menu>,
                    document.body,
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

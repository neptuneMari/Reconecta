import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Bell, CalendarClock, CheckCheck, ChevronRight, Phone, Send, X } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useStoredState } from '../../hooks/useStoredState';
import { storageKey } from '../../services/storageNames';
import { theme } from '../../styles/theme';
import type { Cliente } from '../../types/cliente';
import { chaveDoRetorno, descreverDistancia, descreverHorario } from '../../utils/agenda';
import {
    CATEGORIAS_AVISO,
    contadorDoSino,
    isLido,
    marcarLidos,
    parseAvisosLidos,
    type Aviso,
    type CategoriaAviso,
    type DestinoAviso,
} from '../../utils/avisos';
import { pluralize } from '../../utils/format';
import { comoContatar } from '../../utils/planner';
import {
    Wrapper,
    BellButton,
    Count,
    Backdrop,
    Panel,
    PanelHead,
    Tabs,
    Tab,
    Categorias,
    Categoria,
    Etiqueta,
    List,
    Item,
    ItemMain,
    Dismiss,
    Pessoas,
    Pessoa,
    Empty,
} from './MenuAvisos.styles';

const MAX_PESSOAS = 4;

interface MenuAvisosProps {
    notifications: Aviso[];
    onOpenTarget: (target: DestinoAviso) => void;
    onContact: (cliente: Cliente) => void;
    onPostpone: (cliente: Cliente) => void;
}

type Aba = 'nao-lidas' | 'todas';

const quandoDoRetorno = (cliente: Cliente): string => {
    if (!cliente.nextFollowUpAt) return 'Sem dia marcado';
    const distancia = descreverDistancia(chaveDoRetorno(cliente.nextFollowUpAt ?? ''));
    const horario = descreverHorario({ time: cliente.followUpTime, minutes: cliente.followUpMinutes });
    return [distancia === 'hoje' ? 'Hoje' : distancia.replace(/^./, (c) => c.toUpperCase()), horario]
        .filter(Boolean)
        .join(' · ');
};

export const MenuAvisos = ({ notifications, onOpenTarget, onContact, onPostpone }: MenuAvisosProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [aba, setAba] = useState<Aba>('nao-lidas');
    const [categoria, setCategoria] = useState<CategoriaAviso | 'todas'>('todas');
    const [lidos, setLidos] = useStoredState(storageKey('avisos-lidos'), parseAvisosLidos);
    const isSheet = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleClick = (event: MouseEvent) => {
            const target = event.target as Node;
            if (!wrapperRef.current?.contains(target) && !panelRef.current?.contains(target))
                setIsOpen(false);
        };
        const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && setIsOpen(false);

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    const portal = (node: ReactNode) => (isSheet ? createPortal(node, document.body) : node);

    const naoLidos = notifications.filter((aviso) => !isLido(aviso, lidos));
    const count = naoLidos.length;
    const daAba = aba === 'nao-lidas' ? naoLidos : notifications;
    const categorias = CATEGORIAS_AVISO.map((item) => ({
        ...item,
        total: daAba.filter((aviso) => aviso.categoria === item.id).length,
    })).filter(({ total, id }) => total > 0 || id === categoria);
    const shown = categoria === 'todas' ? daAba : daAba.filter((aviso) => aviso.categoria === categoria);
    const rotuloCategoria = (id: CategoriaAviso) => CATEGORIAS_AVISO.find((item) => item.id === id)?.label;

    const marcar = (avisos: Aviso[]) => setLidos((current) => marcarLidos(current, avisos, notifications));
    const abrir = (aviso: Aviso) => {
        marcar([aviso]);
        setIsOpen(false);
        onOpenTarget(aviso.target);
    };
    const toggle = () => {
        if (!isOpen) setAba(count > 0 ? 'nao-lidas' : 'todas');
        setIsOpen((open) => !open);
    };

    return (
        <Wrapper ref={wrapperRef}>
            <BellButton
                aria-label={
                    count ? `Notificações: ${pluralize(count, 'não lida', 'não lidas')}` : 'Notificações'
                }
                aria-expanded={isOpen}
                aria-controls="notifications-panel"
                onClick={toggle}
            >
                <Bell size={20} aria-hidden="true" />
                {count > 0 && <Count aria-hidden="true">{contadorDoSino(count)}</Count>}
            </BellButton>

            {isOpen &&
                portal(
                    <>
                        {isSheet && <Backdrop aria-hidden="true" onClick={() => setIsOpen(false)} />}
                        <Panel
                            ref={panelRef}
                            id="notifications-panel"
                            $sheet={isSheet}
                            role="dialog"
                            aria-label="Notificações"
                        >
                            <PanelHead>
                                <h2>Notificações</h2>
                                {count > 0 && (
                                    <button type="button" onClick={() => marcar(notifications)}>
                                        <CheckCheck size={16} aria-hidden="true" />
                                        Marcar todas como lidas
                                    </button>
                                )}
                                {isSheet && (
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        aria-label="Fechar"
                                    >
                                        <X size={18} aria-hidden="true" />
                                    </button>
                                )}
                            </PanelHead>

                            <Tabs role="tablist" aria-label="Quais notificações mostrar">
                                <Tab
                                    type="button"
                                    role="tab"
                                    aria-selected={aba === 'nao-lidas'}
                                    $active={aba === 'nao-lidas'}
                                    onClick={() => setAba('nao-lidas')}
                                >
                                    Não lidas {count > 0 && <small>{count}</small>}
                                </Tab>
                                <Tab
                                    type="button"
                                    role="tab"
                                    aria-selected={aba === 'todas'}
                                    $active={aba === 'todas'}
                                    onClick={() => setAba('todas')}
                                >
                                    Todas {notifications.length > 0 && <small>{notifications.length}</small>}
                                </Tab>
                            </Tabs>

                            {categorias.length > 0 && (
                                <Categorias role="group" aria-label="Filtrar por categoria">
                                    <Categoria
                                        type="button"
                                        $active={categoria === 'todas'}
                                        aria-pressed={categoria === 'todas'}
                                        onClick={() => setCategoria('todas')}
                                    >
                                        Tudo
                                    </Categoria>
                                    {categorias.map(({ id, label, total }) => (
                                        <Categoria
                                            key={id}
                                            type="button"
                                            $active={categoria === id}
                                            aria-pressed={categoria === id}
                                            onClick={() => setCategoria(categoria === id ? 'todas' : id)}
                                        >
                                            {label} <small>{total}</small>
                                        </Categoria>
                                    ))}
                                </Categorias>
                            )}

                            {shown.length === 0 ? (
                                <Empty>
                                    {notifications.length === 0
                                        ? 'Tudo em dia por aqui.'
                                        : daAba.length > 0
                                          ? 'Nada nesta categoria.'
                                          : 'Nada novo. Veja os avisos já lidos em “Todas”.'}
                                </Empty>
                            ) : (
                                <List>
                                    {shown.map((aviso) => {
                                        const lido = isLido(aviso, lidos);
                                        const pessoas = aviso.clientes?.slice(0, MAX_PESSOAS) ?? [];
                                        const resto = (aviso.clientes?.length ?? 0) - pessoas.length;
                                        return (
                                            <Item key={aviso.id} $urgencia={aviso.urgencia} $lido={lido}>
                                                <ItemMain type="button" onClick={() => abrir(aviso)}>
                                                    <div>
                                                        <Etiqueta>
                                                            {rotuloCategoria(aviso.categoria)}
                                                        </Etiqueta>
                                                        <strong>{aviso.title}</strong>
                                                        <span>{aviso.description}</span>
                                                    </div>
                                                    <ChevronRight size={18} aria-hidden="true" />
                                                </ItemMain>
                                                {!lido && (
                                                    <Dismiss
                                                        type="button"
                                                        onClick={() => marcar([aviso])}
                                                        aria-label={`Marcar “${aviso.title}” como lida`}
                                                        title="Marcar como lida"
                                                    >
                                                        <X size={14} aria-hidden="true" />
                                                    </Dismiss>
                                                )}

                                                {pessoas.length > 0 && (
                                                    <Pessoas>
                                                        {pessoas.map((cliente) => {
                                                            const ligar =
                                                                comoContatar(cliente).kind === 'ligar';
                                                            return (
                                                                <Pessoa key={cliente.id}>
                                                                    <div>
                                                                        <strong>{cliente.name}</strong>
                                                                        <small>
                                                                            {quandoDoRetorno(cliente)}
                                                                        </small>
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setIsOpen(false);
                                                                            onContact(cliente);
                                                                        }}
                                                                        aria-label={`${ligar ? 'Ligar para' : 'Contatar'} ${cliente.name}`}
                                                                    >
                                                                        {ligar ? (
                                                                            <Phone
                                                                                size={14}
                                                                                aria-hidden="true"
                                                                            />
                                                                        ) : (
                                                                            <Send
                                                                                size={14}
                                                                                aria-hidden="true"
                                                                            />
                                                                        )}
                                                                        {ligar ? 'Ligar' : 'Contatar'}
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onPostpone(cliente)}
                                                                        aria-label={`Adiar ${cliente.name} para amanhã`}
                                                                    >
                                                                        <CalendarClock
                                                                            size={14}
                                                                            aria-hidden="true"
                                                                        />
                                                                        Amanhã
                                                                    </button>
                                                                </Pessoa>
                                                            );
                                                        })}
                                                        {resto > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => abrir(aviso)}
                                                            >
                                                                e mais {resto}: ver todos na agenda
                                                            </button>
                                                        )}
                                                    </Pessoas>
                                                )}
                                            </Item>
                                        );
                                    })}
                                </List>
                            )}
                        </Panel>
                    </>,
                )}
        </Wrapper>
    );
};

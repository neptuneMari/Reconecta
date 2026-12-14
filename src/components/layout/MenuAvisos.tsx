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
    contadorDoSino,
    isLido,
    marcarLidos,
    parseAvisosLidos,
    type Aviso,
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
    const distancia = descreverDistancia(chaveDoRetorno(cliente.nextFollowUpAt ?? ''));
    const horario = descreverHorario({ time: cliente.followUpTime, minutes: cliente.followUpMinutes });
    return [distancia === 'hoje' ? 'Hoje' : distancia.replace(/^./, (c) => c.toUpperCase()), horario]
        .filter(Boolean)
        .join(' · ');
};

export const MenuAvisos = ({ notifications, onOpenTarget, onContact, onPostpone }: MenuAvisosProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [aba, setAba] = useState<Aba>('nao-lidas');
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

    // No celular a gaveta vai direto no <body>: o desfoque da barra do topo prenderia um elemento fixo dentro dela.
    const portal = (node: ReactNode) => (isSheet ? createPortal(node, document.body) : node);

    const naoLidos = notifications.filter((aviso) => !isLido(aviso, lidos));
    const count = naoLidos.length;
    const shown = aba === 'nao-lidas' ? naoLidos : notifications;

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

                            {shown.length === 0 ? (
                                <Empty>
                                    {notifications.length === 0
                                        ? 'Tudo em dia por aqui.'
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

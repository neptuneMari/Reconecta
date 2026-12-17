import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Bell, BellOff, CalendarClock, Check, CheckCheck, ChevronRight, Phone, Send, X } from 'lucide-react';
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
    type UrgenciaAviso,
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
    GroupLabel,
    UnreadDot,
    FilterRow,
} from './MenuAvisos.styles';

import { parseHistoricoAvisos, registrarAvisos } from '../../utils/historicoAvisos';
import { AvisoIcone } from './AvisoIcone';
import { Tooltip } from '../ui/Tooltip';
import { EmptyState } from '../ui/EmptyState';

const MAX_PESSOAS = 4;

interface MenuAvisosProps {
    notifications: Aviso[];
    onOpenTarget: (target: DestinoAviso) => void;
    onContact: (cliente: Cliente) => void;
    onPostpone: (cliente: Cliente) => void;
}

type Aba = 'nao-lidas' | 'todas' | 'historico';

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
    const [urgencia, setUrgencia] = useState<UrgenciaAviso | 'todas'>('todas');
    const [periodo, setPeriodo] = useState('todos');
    const [lidos, setLidos] = useStoredState(storageKey('avisos-lidos'), parseAvisosLidos);
    const [historico, setHistorico] = useStoredState(storageKey('historico-avisos-v1'), parseHistoricoAvisos);
    useEffect(() => {
        setHistorico((atual) => registrarAvisos(atual, notifications, new Date().toISOString()));
    }, [notifications, setHistorico]);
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
        const handleKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setIsOpen(false);
            wrapperRef.current?.querySelector('button')?.focus();
        };

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    const portal = (node: ReactNode) => (isSheet ? createPortal(node, document.body) : node);

    const naoLidos = useMemo(
        () => notifications.filter((aviso) => !isLido(aviso, lidos)),
        [notifications, lidos],
    );
    const count = naoLidos.length;
    const daAba = aba === 'nao-lidas' ? naoLidos : notifications;
    const categorias = CATEGORIAS_AVISO.map((item) => ({
        ...item,
        total: daAba.filter((aviso) => aviso.categoria === item.id).length,
    })).filter(({ total, id }) => total > 0 || id === categoria);
    const shown = useMemo(
        () =>
            daAba
                .filter(
                    (aviso) =>
                        (categoria === 'todas' || aviso.categoria === categoria) &&
                        (urgencia === 'todas' || aviso.urgencia === urgencia),
                )
                .sort(
                    (a, b) =>
                        ['atrasado', 'hoje', 'info'].indexOf(a.urgencia) -
                        ['atrasado', 'hoje', 'info'].indexOf(b.urgencia),
                ),
        [daAba, categoria, urgencia],
    );
    const historicoFiltrado = useMemo(
        () =>
            historico.filter((registro) => {
                const limite = new Date();
                limite.setHours(0, 0, 0, 0);
                if (periodo === '7') limite.setDate(limite.getDate() - 6);
                if (periodo === '30') limite.setDate(limite.getDate() - 29);
                return (
                    (categoria === 'todas' || registro.categoria === categoria) &&
                    (periodo === 'todos' || Date.parse(registro.data) >= limite.getTime())
                );
            }),
        [historico, categoria, periodo],
    );
    const rotuloCategoria = (id: CategoriaAviso) => CATEGORIAS_AVISO.find((item) => item.id === id)?.label;

    const marcar = (avisos: Aviso[]) => setLidos((current) => marcarLidos(current, avisos, notifications));
    const abrir = (aviso: Aviso) => {
        marcar([aviso]);
        setIsOpen(false);
        onOpenTarget(aviso.target);
    };
    const toggle = () => {
        if (!isOpen) {
            setAba(count > 0 ? 'nao-lidas' : 'todas');
            setCategoria('todas');
            setUrgencia('todas');
            setPeriodo('todos');
        }
        setIsOpen((open) => !open);
    };

    return (
        <Wrapper ref={wrapperRef}>
            <Tooltip label="Notificações">
                <BellButton
                    type="button"
                    aria-label={
                        count ? `Notificações: ${pluralize(count, 'não lida', 'não lidas')}` : 'Notificações'
                    }
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? 'notifications-panel' : undefined}
                    onClick={toggle}
                >
                    <Bell size={20} aria-hidden="true" />
                    {count > 0 && <Count aria-hidden="true">{contadorDoSino(count)}</Count>}
                </BellButton>
            </Tooltip>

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
                                    onClick={() => {
                                        setAba('nao-lidas');
                                        setCategoria('todas');
                                    }}
                                >
                                    Não lidas {count > 0 && <small>{count}</small>}
                                </Tab>
                                <Tab
                                    type="button"
                                    role="tab"
                                    aria-selected={aba === 'todas'}
                                    $active={aba === 'todas'}
                                    onClick={() => {
                                        setAba('todas');
                                        setCategoria('todas');
                                    }}
                                >
                                    Todas {notifications.length > 0 && <small>{notifications.length}</small>}
                                </Tab>
                                <Tab
                                    type="button"
                                    role="tab"
                                    aria-selected={aba === 'historico'}
                                    $active={aba === 'historico'}
                                    onClick={() => {
                                        setAba('historico');
                                        setCategoria('todas');
                                    }}
                                >
                                    Histórico
                                </Tab>
                            </Tabs>

                            {aba !== 'historico' && categorias.length > 0 && (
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

                            <FilterRow>
                                {aba === 'historico' ? (
                                    <>
                                        <select
                                            aria-label="Categoria do histórico"
                                            value={categoria}
                                            onChange={(e) =>
                                                setCategoria(e.target.value as CategoriaAviso | 'todas')
                                            }
                                        >
                                            <option value="todas">Todas as categorias</option>
                                            {CATEGORIAS_AVISO.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.label}
                                                </option>
                                            ))}
                                        </select>
                                        <select
                                            aria-label="Período do histórico"
                                            value={periodo}
                                            onChange={(e) => setPeriodo(e.target.value)}
                                        >
                                            <option value="todos">Todo o período</option>
                                            <option value="hoje">Hoje</option>
                                            <option value="7">Últimos 7 dias</option>
                                            <option value="30">Últimos 30 dias</option>
                                        </select>
                                    </>
                                ) : (
                                    <select
                                        aria-label="Prioridade dos avisos"
                                        value={urgencia}
                                        onChange={(e) =>
                                            setUrgencia(e.target.value as UrgenciaAviso | 'todas')
                                        }
                                    >
                                        <option value="todas">Todas as prioridades</option>
                                        <option value="atrasado">Requer atenção</option>
                                        <option value="hoje">Hoje</option>
                                        <option value="info">Informativos</option>
                                    </select>
                                )}
                            </FilterRow>
                            {aba === 'historico' ? (
                                <List>
                                    <GroupLabel>Últimos 300 avisos registrados neste navegador</GroupLabel>
                                    {historicoFiltrado.length === 0 && (
                                        <EmptyState
                                            icon={<BellOff size={24} />}
                                            title="Nenhum registro encontrado"
                                            hint="Altere os filtros para consultar outros avisos."
                                        />
                                    )}
                                    {historicoFiltrado.map((registro) => (
                                        <Item key={registro.chave} $urgencia="info" $lido>
                                            <ItemMain as="div">
                                                <div>
                                                    <Etiqueta>
                                                        {CATEGORIAS_AVISO.find(
                                                            (c) => c.id === registro.categoria,
                                                        )?.label ?? 'Aviso'}
                                                    </Etiqueta>
                                                    <strong>{registro.titulo}</strong>
                                                    <span>
                                                        {new Date(registro.data).toLocaleString('pt-BR')}
                                                    </span>
                                                </div>
                                            </ItemMain>
                                        </Item>
                                    ))}
                                </List>
                            ) : shown.length === 0 ? (
                                <EmptyState
                                    icon={<BellOff size={24} />}
                                    title={
                                        notifications.length === 0
                                            ? 'Tudo em dia!'
                                            : daAba.length > 0
                                              ? 'Nenhum aviso neste filtro'
                                              : 'Você está em dia!'
                                    }
                                    hint={
                                        notifications.length === 0
                                            ? 'Novos avisos aparecerão aqui.'
                                            : 'Consulte todos os avisos na aba Todas.'
                                    }
                                />
                            ) : (
                                <List>
                                    {shown.map((aviso, index, ordenados) => {
                                        const lido = isLido(aviso, lidos);
                                        const pessoas = aviso.clientes?.slice(0, MAX_PESSOAS) ?? [];
                                        const resto = (aviso.clientes?.length ?? 0) - pessoas.length;
                                        return (
                                            <Item key={aviso.id} $urgencia={aviso.urgencia} $lido={lido}>
                                                {(index === 0 ||
                                                    ordenados[index - 1].urgencia !== aviso.urgencia) && (
                                                    <GroupLabel>
                                                        {aviso.urgencia === 'atrasado'
                                                            ? 'Requer atenção'
                                                            : aviso.urgencia === 'hoje'
                                                              ? 'Hoje'
                                                              : 'Informativos'}
                                                    </GroupLabel>
                                                )}
                                                <ItemMain type="button" onClick={() => abrir(aviso)}>
                                                    <AvisoIcone categoria={aviso.categoria} />
                                                    <div>
                                                        <Etiqueta>
                                                            {rotuloCategoria(aviso.categoria)}
                                                        </Etiqueta>
                                                        <strong>
                                                            {!lido && <UnreadDot aria-label="Não lida" />}
                                                            {aviso.title}
                                                        </strong>
                                                        <span>{aviso.description}</span>
                                                    </div>
                                                    <ChevronRight size={18} aria-hidden="true" />
                                                </ItemMain>
                                                {!lido && (
                                                    <Tooltip label="Marcar como lida">
                                                        <Dismiss
                                                            type="button"
                                                            onClick={() => marcar([aviso])}
                                                            aria-label={`Marcar “${aviso.title}” como lida`}
                                                        >
                                                            <Check size={14} aria-hidden="true" />
                                                        </Dismiss>
                                                    </Tooltip>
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

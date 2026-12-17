import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
    CalendarDays,
    CalendarPlus,
    CalendarSync,
    CalendarX,
    CircleCheck,
    Clock,
    FileText,
    MoreVertical,
    Send,
} from 'lucide-react';
import { CANAL_RETORNO_LABEL, fromChaveDia, type ChaveDia } from '../../utils/agenda';
import {
    canalParaContatar,
    horarioDaTarefa,
    situacaoDaTarefa,
    tomDaTarefa,
    type Tarefa,
} from '../../utils/planner';
import { Menu, MenuButton, MenuItem, Wrapper } from '../clientes/MenuLinha.styles';
import type { AcoesTarefa } from './ItensPlanner';
import { Swatch } from './Planner.styles';
import { Contagem, Data, Item, Mais, Painel, Titulo, VerTodos, Vazio } from './PainelDoDia.styles';
import { formatClock } from '../../utils/format';

const dataPorExtenso = (day: ChaveDia) =>
    fromChaveDia(day)
        .toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
        .replace(/ de (\p{L})/u, (_, letra: string) => ` de ${letra.toUpperCase()}`);

const detalhe = (tarefa: Tarefa) => {
    const { followUpNote, followUpChannel } = tarefa.cliente;
    if (followUpNote) return followUpNote;
    if (tarefa.tipo === 'previsto') return 'Sem resposta · retorno previsto';
    return followUpChannel ? `Retorno por ${CANAL_RETORNO_LABEL[followUpChannel]}` : 'Retorno agendado';
};

const ALTURA_MENU = 260;

export const MenuTarefa = ({ tarefa, acoes }: { tarefa: Tarefa; acoes: AcoesTarefa }) => {
    const [posicao, setPosicao] = useState<CSSProperties>();
    const isOpen = Boolean(posicao);
    const setIsOpen = (open: boolean) => {
        if (!open) return setPosicao(undefined);
        const rect = buttonRef.current?.getBoundingClientRect();
        if (!rect) return;
        const acima = rect.bottom + ALTURA_MENU > window.innerHeight;
        setPosicao({
            position: 'fixed',
            right: window.innerWidth - rect.right,
            ...(acima
                ? { top: 'auto', bottom: window.innerHeight - rect.top + 4 }
                : { top: rect.bottom + 4 }),
        });
    };
    const buttonRef = useRef<HTMLButtonElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const canal = canalParaContatar(tarefa.cliente);

    useEffect(() => {
        if (!isOpen) return;
        menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
        const handleClick = (event: MouseEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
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

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            setIsOpen(false);
            return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        const items = Array.from(
            menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [],
        );
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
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
                aria-label={`Ações para ${tarefa.cliente.name}`}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(!isOpen)}
            >
                <MoreVertical size={18} aria-hidden="true" />
            </MenuButton>
            {isOpen && (
                <Menu ref={menuRef} role="menu" style={posicao} onKeyDown={handleKeyDown}>
                    <MenuItem
                        type="button"
                        role="menuitem"
                        onClick={() => run(() => acoes.onContact(tarefa))}
                    >
                        <Send size={16} aria-hidden="true" />
                        {canal ? `Contatar por ${CANAL_RETORNO_LABEL[canal]}` : 'Contatar'}
                    </MenuItem>
                    <MenuItem
                        type="button"
                        role="menuitem"
                        onClick={() => run(() => acoes.onReschedule(tarefa))}
                    >
                        <CalendarSync size={16} aria-hidden="true" />
                        Remarcar
                    </MenuItem>
                    <MenuItem
                        type="button"
                        role="menuitem"
                        onClick={() => run(() => acoes.onPostpone(tarefa, 1))}
                    >
                        <Clock size={16} aria-hidden="true" />
                        Adiar 1 dia
                    </MenuItem>
                    {tarefa.tipo === 'agendado' && (
                        <>
                            <MenuItem
                                type="button"
                                role="menuitem"
                                onClick={() =>
                                    run(() => acoes.onConfirm(tarefa, !tarefa.cliente.followUpConfirmado))
                                }
                            >
                                <CircleCheck size={16} aria-hidden="true" />
                                {tarefa.cliente.followUpConfirmado
                                    ? 'Desfazer confirmação'
                                    : 'Cliente confirmou'}
                            </MenuItem>
                            <MenuItem
                                type="button"
                                role="menuitem"
                                onClick={() => run(() => acoes.onCancel(tarefa))}
                            >
                                <CalendarX size={16} aria-hidden="true" />
                                Cancelar retorno
                            </MenuItem>
                        </>
                    )}
                    <MenuItem
                        type="button"
                        role="menuitem"
                        onClick={() => run(() => acoes.onOpenCliente(tarefa.cliente.id))}
                    >
                        <FileText size={16} aria-hidden="true" />
                        Abrir ficha
                    </MenuItem>
                </Menu>
            )}
        </Wrapper>
    );
};

interface PainelDoDiaProps extends AcoesTarefa {
    day: ChaveDia;
    today: ChaveDia;
    tarefas: Tarefa[];
    onCreate: (day: ChaveDia) => void;
    onOpenDay: (day: ChaveDia) => void;
    onVerTodos: () => void;
}

const MAXIMO = 5;

export const PainelDoDia = ({
    day,
    today,
    tarefas,
    onCreate,
    onOpenDay,
    onVerTodos,
    ...acoes
}: PainelDoDiaProps) => (
    <Painel aria-labelledby="painel-dia-titulo">
        <Titulo id="painel-dia-titulo">
            <CalendarDays size={22} aria-hidden="true" />
            Resumo do dia
        </Titulo>
        <Data>{dataPorExtenso(day)}</Data>
        <Contagem>{tarefas.length === 1 ? '1 agendamento' : `${tarefas.length} agendamentos`}</Contagem>

        {tarefas.length ? (
            <ul>
                {tarefas.slice(0, MAXIMO).map((tarefa) => {
                    const start = horarioDaTarefa(tarefa)?.start;
                    return (
                        <Item key={`${tarefa.tipo}-${tarefa.cliente.id}`}>
                            <Swatch $tone={tomDaTarefa(tarefa, today)} aria-hidden="true" />
                            <div>
                                <time>{start === undefined ? 'Sem horário' : formatClock(start)}</time>
                                <button type="button" onClick={() => acoes.onOpenCliente(tarefa.cliente.id)}>
                                    {tarefa.cliente.name}
                                </button>
                                <small>
                                    {tarefa.tipo === 'agendado' && `${situacaoDaTarefa(tarefa, today)} · `}
                                    {detalhe(tarefa)}
                                </small>
                            </div>
                            <MenuTarefa tarefa={tarefa} acoes={acoes} />
                        </Item>
                    );
                })}
                {tarefas.length > MAXIMO && (
                    <Mais>
                        <button type="button" onClick={() => onOpenDay(day)}>
                            +{tarefas.length - MAXIMO} neste dia
                        </button>
                    </Mais>
                )}
            </ul>
        ) : (
            <Vazio>
                <p>{day < today ? 'Nada estava marcado para este dia.' : 'Nada marcado para este dia.'}</p>
                {day >= today && (
                    <button type="button" onClick={() => onCreate(day)}>
                        <CalendarPlus size={16} aria-hidden="true" />
                        Agendar neste dia
                    </button>
                )}
            </Vazio>
        )}

        <VerTodos type="button" onClick={onVerTodos}>
            <CalendarDays size={16} aria-hidden="true" />
            Ver todos os agendamentos
        </VerTodos>
    </Painel>
);

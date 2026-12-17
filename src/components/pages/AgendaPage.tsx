import { useMemo, useState } from 'react';
import {
    CalendarCheck,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    CircleCheck,
    Clock,
    Plus,
    Search,
    SlidersHorizontal,
} from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { theme } from '../../styles/theme';
import {
    CANAIS_RETORNO,
    type Agendamento,
    type CanalRetorno,
    type Cliente,
    type ResultadoLigacao,
} from '../../types/cliente';
import {
    adiar,
    agendamentoDoCliente,
    CANAL_RETORNO_LABEL,
    fromChaveDia,
    toChaveDia,
    type ChaveDia,
} from '../../utils/agenda';
import {
    agrupar,
    comoContatar,
    diasDaSemana,
    FILTRO_VAZIO,
    filtrarFeitos,
    filtrarHistorico,
    filtrarTarefas,
    getFeitos,
    getHistoricoAgendamentos,
    getTarefas,
    moverDia,
    moverMes,
    tomDaTarefa,
    type FiltroPlanner,
    type Tarefa,
    type Tom,
} from '../../utils/planner';
import { DialogoAgendarRetorno } from '../clientes/DialogoAgendarRetorno';
import { DialogoLigacao } from '../agenda/DialogoLigacao';
import { TarefasDoDia } from '../agenda/TarefasDoDia';
import { FaixaDias } from '../agenda/FaixaDias';
import { PageHeader } from '../layout/PageHeader';
import { PAGINAS } from '../layout/navegacao';
import { PainelDoDia } from '../agenda/PainelDoDia';
import {
    AreaAgenda,
    BotaoFiltros,
    Busca,
    Calendario,
    CalendarioTopo,
    Canal,
    Corpo,
    Filtros,
    FiltroTom,
    NavButtons,
    NovoAgendamento,
    Numero,
    Numeros,
    PainelFiltros,
    Swatch,
    Toolbar,
    ViewOption,
    Views,
} from '../agenda/Planner.styles';
import { PlannerDia } from '../agenda/PlannerDia';
import { PlannerLista } from '../agenda/PlannerLista';
import { PlannerMes } from '../agenda/PlannerMes';
import { PlannerSemana } from '../agenda/PlannerSemana';
import { useArrastarSoltar } from '../agenda/useArrastarSoltar';
import { capitalize } from '../../utils/format';

export type Visao = 'mes' | 'semana' | 'dia' | 'lista';

const VISOES: { id: Visao; label: string; phone: boolean }[] = [
    { id: 'mes', label: 'Mês', phone: false },
    { id: 'semana', label: 'Semana', phone: false },
    { id: 'dia', label: 'Dia', phone: true },
    { id: 'lista', label: 'Lista', phone: true },
];

const TONS: Tom[] = ['agendado', 'previsto', 'atrasado', 'feito'];

const LEGENDA: { tom: Tom; label: string }[] = [
    { tom: 'agendado', label: 'Agendado' },
    { tom: 'previsto', label: 'Sem resposta' },
    { tom: 'atrasado', label: 'Atrasado' },
    { tom: 'feito', label: 'Feito' },
];

const tituloDaSemana = (cursor: ChaveDia): string => {
    const days = diasDaSemana(cursor);
    const first = fromChaveDia(days[0]);
    const last = fromChaveDia(days[6]);
    const sameMonth = first.getMonth() === last.getMonth();
    const start = first.toLocaleDateString(
        'pt-BR',
        sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' },
    );
    const end = last.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    return `Semana de ${start} a ${end}`;
};

const titulo = (visao: Visao, cursor: ChaveDia): string => {
    const date = fromChaveDia(cursor);
    if (visao === 'lista') return 'Lista de retornos';
    if (visao === 'mes')
        return capitalize(date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
    if (visao === 'semana') return tituloDaSemana(cursor);
    return capitalize(
        date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    );
};

type Janela = { kind: 'tarefa'; tarefa: Tarefa } | { kind: 'novo'; day?: ChaveDia; time?: string };

interface AgendaPageProps {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
    onContact: (cliente: Cliente) => void;
    onReschedule: (id: string, agendamento?: Agendamento) => void;
    onConfirm: (id: string, confirmado: boolean) => void;
    onRegisterCall: (id: string, resultado: ResultadoLigacao) => void;
    initialView?: Visao;
}

export const AgendaPage = ({
    clientes,
    onOpenCliente,
    onContact,
    onReschedule,
    onConfirm,
    onRegisterCall,
    initialView = 'semana',
}: AgendaPageProps) => {
    const { notifications } = useConfiguracoes().configuracoes;
    const isPhone = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
    const [today] = useState(() => toChaveDia(new Date()));
    const [escolhida, setVisao] = useState<Visao>(initialView);
    const [cursor, setCursor] = useState<ChaveDia>(today);
    const [selected, setSelected] = useState<ChaveDia>(today);
    const [janela, setJanela] = useState<Janela>();
    const [filtro, setFiltro] = useState<FiltroPlanner>(FILTRO_VAZIO);
    const [ligando, setLigando] = useState<Cliente & { phone: string }>();
    const [responsavel, setResponsavel] = useState('');
    const responsaveis = useMemo(
        () =>
            [
                ...new Set(clientes.map((c) => c.responsible?.trim()).filter((r): r is string => Boolean(r))),
            ].sort((a, b) => a.localeCompare(b, 'pt-BR')),
        [clientes],
    );
    const clientesFiltrados = useMemo(
        () =>
            clientes.filter(
                (c) =>
                    !responsavel ||
                    (responsavel === '__sem__'
                        ? !c.responsible?.trim()
                        : c.responsible?.trim() === responsavel),
            ),
        [clientes, responsavel],
    );
    const [filtrosAbertos, setFiltrosAbertos] = useState(false);

    const visao: Visao = isPhone && (escolhida === 'mes' || escolhida === 'semana') ? 'dia' : escolhida;

    const todasTarefas = useMemo(
        () => getTarefas(clientesFiltrados, notifications, fromChaveDia(today)),
        [clientesFiltrados, notifications, today],
    );
    const todosFeitos = useMemo(() => getFeitos(clientesFiltrados), [clientesFiltrados]);
    const tarefas = useMemo(() => filtrarTarefas(todasTarefas, filtro, today), [todasTarefas, filtro, today]);
    const feitos = useMemo(() => filtrarFeitos(todosFeitos, filtro), [todosFeitos, filtro]);
    const historico = useMemo(
        () => filtrarHistorico(getHistoricoAgendamentos(clientesFiltrados), filtro),
        [clientesFiltrados, filtro],
    );
    const tarefasPorDia = useMemo(() => agrupar(tarefas), [tarefas]);
    const feitosPorDia = useMemo(() => agrupar(feitos), [feitos]);
    const atrasadas = tarefas.filter((tarefa) => tomDaTarefa(tarefa, today) === 'atrasado');
    const atrasadasTodas = todasTarefas.filter((tarefa) => tomDaTarefa(tarefa, today) === 'atrasado');

    const drag = useArrastarSoltar(today, (tarefa, day, time) => {
        const atual = agendamentoDoCliente(tarefa.cliente);
        onReschedule(tarefa.cliente.id, { ...atual, date: day, ...(time ? { time } : {}) });
    });

    const acoes = {
        onOpenCliente,
        onContact: ({ cliente }: Tarefa) => {
            const contato = comoContatar(cliente);
            if (contato.kind === 'ligar') setLigando(contato.cliente);
            else onContact(contato.cliente);
        },
        onReschedule: (tarefa: Tarefa) => setJanela({ kind: 'tarefa', tarefa }),
        onPostpone: ({ cliente }: Tarefa, days: number) =>
            onReschedule(cliente.id, adiar(agendamentoDoCliente(cliente), days)),
        onConfirm: ({ cliente }: Tarefa, confirmado: boolean) => onConfirm(cliente.id, confirmado),
        onCancel: ({ cliente }: Tarefa) => onReschedule(cliente.id, undefined),
    };
    const criar = (day?: ChaveDia, time?: string) => setJanela({ kind: 'novo', day, time });

    const move = (delta: number) => {
        const next =
            visao === 'mes'
                ? moverMes(cursor, delta)
                : moverDia(cursor, visao === 'semana' ? delta * 7 : delta);
        setCursor(next);
        if (visao !== 'mes') setSelected(next);
    };

    const openDay = (day: ChaveDia) => {
        setCursor(day);
        setSelected(day);
        setVisao('dia');
    };

    const somente = (tom?: Tom): Tom[] => (tom ? TONS.filter((item) => item !== tom) : []);
    const tomAtivo =
        filtro.ocultos.length === TONS.length - 1
            ? TONS.find((tom) => !filtro.ocultos.includes(tom))
            : undefined;
    const escolherTom = (tom?: Tom) => setFiltro((current) => ({ ...current, ocultos: somente(tom) }));

    const abrir = (destino: Visao, tom?: Tom) => {
        setFiltro({ ...FILTRO_VAZIO, ocultos: somente(tom) });
        setCursor(today);
        setSelected(today);
        setVisao(destino);
    };

    const janelaCliente = janela?.kind === 'tarefa' ? janela.tarefa.cliente : undefined;

    const stats = [
        {
            id: 'hoje',
            label: 'a fazer hoje',
            icon: CalendarCheck,
            value: todasTarefas.filter(({ dia }) => dia === today).length + atrasadasTodas.length,
            onClick: () => abrir('dia'),
        },
        {
            id: 'atrasado',
            label: 'atrasados',
            icon: Clock,
            value: atrasadasTodas.length,
            onClick: () => abrir('lista', 'atrasado'),
        },
        {
            id: 'feito',
            label: 'feitos hoje',
            icon: CircleCheck,
            value: todosFeitos.filter(({ dia }) => dia === today).length,
            onClick: () => abrir('dia'),
        },
        {
            id: 'frente',
            label: 'à frente',
            icon: CalendarDays,
            value: todasTarefas.filter(({ tipo, dia }) => tipo === 'agendado' && dia > today).length,
            onClick: () => abrir('lista', 'agendado'),
        },
    ] as const;
    const filtrosAtivos =
        (tomAtivo ? 1 : 0) +
        (filtro.canal === 'todos' ? 0 : 1) +
        (responsavel ? 1 : 0) +
        (filtro.busca.trim() ? 1 : 0);

    return (
        <>
            <PageHeader
                {...PAGINAS.agenda}
                actions={
                    <NovoAgendamento
                        type="button"
                        onClick={() => criar(visao === 'dia' ? cursor : undefined)}
                    >
                        <Plus size={20} aria-hidden="true" />
                        Novo agendamento
                    </NovoAgendamento>
                }
            />

            <Toolbar>
                <Numeros role="group" aria-label="Resumo da agenda">
                    {stats.map(({ id, label, icon: Icon, value, onClick }) => (
                        <Numero
                            key={id}
                            type="button"
                            $tone={id}
                            $alerta={id === 'atrasado' && value > 0}
                            onClick={onClick}
                        >
                            <Icon size={16} aria-hidden="true" />
                            <strong>{value}</strong>
                            {label}
                        </Numero>
                    ))}
                </Numeros>
                <Busca>
                    <Search size={20} aria-hidden="true" />
                    <input
                        type="search"
                        placeholder="Buscar por cliente ou observação..."
                        aria-label="Buscar na agenda"
                        value={filtro.busca}
                        onChange={({ target }) =>
                            setFiltro((current) => ({ ...current, busca: target.value }))
                        }
                    />
                </Busca>
                <BotaoFiltros
                    type="button"
                    $active={filtrosAbertos || filtrosAtivos > 0}
                    aria-expanded={filtrosAbertos}
                    aria-controls="agenda-filtros"
                    onClick={() => setFiltrosAbertos((aberto) => !aberto)}
                >
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    Filtros
                    {filtrosAtivos > 0 && (
                        <span aria-label={`${filtrosAtivos} ativo(s)`}>{filtrosAtivos}</span>
                    )}
                    <ChevronDown size={16} aria-hidden="true" />
                </BotaoFiltros>
            </Toolbar>
            {filtrosAbertos && (
                <PainelFiltros id="agenda-filtros">
                    <Filtros role="group" aria-label="Mostrar na agenda">
                        <FiltroTom
                            type="button"
                            $active={!tomAtivo && !filtro.ocultos.length}
                            aria-pressed={!tomAtivo && !filtro.ocultos.length}
                            onClick={() => escolherTom()}
                        >
                            <Swatch $tone="atrasado" aria-hidden="true" />
                            Todos
                        </FiltroTom>
                        {LEGENDA.map(({ tom, label }) => (
                            <FiltroTom
                                key={tom}
                                type="button"
                                $active={tomAtivo === tom}
                                aria-pressed={tomAtivo === tom}
                                onClick={() => escolherTom(tomAtivo === tom ? undefined : tom)}
                            >
                                <Swatch $tone={tom} aria-hidden="true" />
                                {label}
                            </FiltroTom>
                        ))}
                    </Filtros>
                    <Canal>
                        Canal:
                        <select
                            aria-label="Filtrar por canal"
                            value={filtro.canal}
                            onChange={({ target }) =>
                                setFiltro((current) => ({
                                    ...current,
                                    canal: target.value as CanalRetorno | 'todos',
                                }))
                            }
                        >
                            <option value="todos">Todos</option>
                            {CANAIS_RETORNO.map((canal) => (
                                <option key={canal} value={canal}>
                                    {CANAL_RETORNO_LABEL[canal]}
                                </option>
                            ))}
                        </select>
                    </Canal>
                    <Canal>
                        Responsável:
                        <select
                            value={responsavel}
                            onChange={(e) => setResponsavel(e.target.value)}
                            aria-label="Filtrar por responsável"
                        >
                            <option value="">Todos</option>
                            <option value="__sem__">Sem responsável</option>
                            {responsaveis.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                    </Canal>
                    <BotaoFiltros
                        type="button"
                        $active={false}
                        onClick={() => {
                            setFiltro(FILTRO_VAZIO);
                            setResponsavel('');
                        }}
                    >
                        Limpar filtros
                    </BotaoFiltros>
                </PainelFiltros>
            )}

            <TarefasDoDia
                day={visao === 'mes' ? selected : cursor}
                clientes={clientes}
                onOpenCliente={onOpenCliente}
            />

            <AreaAgenda>
                <Corpo $side={visao === 'mes'}>
                    <div>
                        <Calendario aria-labelledby="planner-title">
                            <CalendarioTopo>
                                {visao !== 'lista' && (
                                    <NavButtons>
                                        <button
                                            type="button"
                                            style={{ width: 'auto', padding: '0 12px' }}
                                            onClick={() => {
                                                setCursor(today);
                                                setSelected(today);
                                            }}
                                        >
                                            Hoje
                                        </button>
                                        <button type="button" onClick={() => move(-1)} aria-label="Anterior">
                                            <ChevronLeft size={18} aria-hidden="true" />
                                        </button>
                                        <button type="button" onClick={() => move(1)} aria-label="Próximo">
                                            <ChevronRight size={18} aria-hidden="true" />
                                        </button>
                                    </NavButtons>
                                )}
                                <h2
                                    id="planner-title"
                                    aria-live="polite"
                                    title={
                                        visao === 'lista' ? undefined : 'Clique duas vezes para voltar a hoje'
                                    }
                                    onDoubleClick={() => {
                                        setCursor(today);
                                        setSelected(today);
                                    }}
                                >
                                    {titulo(visao, cursor)}
                                </h2>
                                <Views role="group" aria-label="Visão da agenda">
                                    {VISOES.filter(({ phone }) => phone || !isPhone).map(({ id, label }) => (
                                        <ViewOption
                                            key={id}
                                            type="button"
                                            $active={visao === id}
                                            aria-pressed={visao === id}
                                            onClick={() => {
                                                setVisao(id);
                                                if (id !== 'mes') setCursor(selected);
                                            }}
                                        >
                                            {label}
                                        </ViewOption>
                                    ))}
                                </Views>
                            </CalendarioTopo>
                            {visao === 'mes' && (
                                <PlannerMes
                                    today={today}
                                    cursor={cursor}
                                    selected={selected}
                                    tarefasPorDia={tarefasPorDia}
                                    feitosPorDia={feitosPorDia}
                                    drag={drag}
                                    onSelectDay={setSelected}
                                    onOpenDay={openDay}
                                />
                            )}
                        </Calendario>

                        {visao === 'semana' && (
                            <PlannerSemana
                                today={today}
                                cursor={cursor}
                                tarefasPorDia={tarefasPorDia}
                                feitosPorDia={feitosPorDia}
                                drag={drag}
                                onOpenDay={openDay}
                                onOpenTarefa={acoes.onReschedule}
                                onOpenCliente={onOpenCliente}
                                onCreate={criar}
                            />
                        )}
                        {visao === 'dia' && (
                            <PlannerDia
                                today={today}
                                day={cursor}
                                tarefas={tarefasPorDia.get(cursor) ?? []}
                                atrasadas={atrasadas}
                                feitos={feitosPorDia.get(cursor) ?? []}
                                drag={drag}
                                onCreate={criar}
                                strip={
                                    isPhone && (
                                        <FaixaDias
                                            today={today}
                                            selected={cursor}
                                            tarefasPorDia={tarefasPorDia}
                                            onSelect={(day) => {
                                                setCursor(day);
                                                setSelected(day);
                                            }}
                                        />
                                    )
                                }
                                {...acoes}
                            />
                        )}
                        {visao === 'lista' && (
                            <PlannerLista
                                today={today}
                                tarefas={tarefas}
                                historico={historico}
                                onOpenDay={openDay}
                                onCreate={() => criar()}
                                {...acoes}
                            />
                        )}
                    </div>

                    {visao === 'mes' && (
                        <PainelDoDia
                            day={selected}
                            today={today}
                            tarefas={tarefasPorDia.get(selected) ?? []}
                            onCreate={criar}
                            onOpenDay={openDay}
                            onVerTodos={() => setVisao('lista')}
                            {...acoes}
                        />
                    )}
                </Corpo>
            </AreaAgenda>

            {isPhone && <div aria-hidden="true" style={{ height: 72 }} />}

            {ligando && (
                <DialogoLigacao
                    cliente={ligando}
                    onRegister={(resultado) => onRegisterCall(ligando.id, resultado)}
                    onReschedule={(agendamento) => onReschedule(ligando.id, agendamento)}
                    onOpenCliente={() => {
                        setLigando(undefined);
                        onOpenCliente(ligando.id);
                    }}
                    onClose={() => setLigando(undefined)}
                />
            )}

            {janela && (
                <DialogoAgendarRetorno
                    key={janelaCliente?.id ?? 'novo'}
                    cliente={janelaCliente}
                    clientes={clientes}
                    initialDate={
                        janela.kind === 'novo' && janela.day && janela.day >= today ? janela.day : undefined
                    }
                    initialTime={janela.kind === 'novo' ? janela.time : undefined}
                    onCancel={() => setJanela(undefined)}
                    onConfirm={(id, agendamento) => {
                        onReschedule(id, agendamento);
                        setJanela(undefined);
                    }}
                />
            )}
        </>
    );
};

import { useMemo, useState } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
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
    filtrarTarefas,
    filtroAtivo,
    getFeitos,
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
import { FaixaDias } from '../agenda/FaixaDias';
import {
    Band,
    Busca,
    CanalSelect,
    Filtros,
    FiltroTom,
    Header,
    NavButtons,
    NovoAgendamento,
    Stat,
    Stats,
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

export type Visao = 'mes' | 'semana' | 'dia' | 'lista';

const VISOES: { id: Visao; label: string; phone: boolean }[] = [
    { id: 'mes', label: 'Mês', phone: false },
    { id: 'semana', label: 'Semana', phone: false },
    { id: 'dia', label: 'Dia', phone: true },
    { id: 'lista', label: 'Lista', phone: true },
];

const LEGENDA: { tom: Tom; label: string }[] = [
    { tom: 'agendado', label: 'Agendado' },
    { tom: 'previsto', label: 'Sem resposta' },
    { tom: 'atrasado', label: 'Atrasado' },
    { tom: 'feito', label: 'Feito' },
];

const capitalizar = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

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
    if (visao === 'lista') return 'Próximos retornos';
    if (visao === 'mes')
        return capitalizar(date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
    if (visao === 'semana') return tituloDaSemana(cursor);
    return capitalizar(
        date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    );
};

type Janela = { kind: 'tarefa'; tarefa: Tarefa } | { kind: 'novo'; day?: ChaveDia; time?: string };

interface AgendaPageProps {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
    onContact: (cliente: Cliente) => void;
    onReschedule: (id: string, agendamento?: Agendamento) => void;
    onRegisterCall: (id: string, resultado: ResultadoLigacao) => void;
    initialView?: Visao;
}

export const AgendaPage = ({
    clientes,
    onOpenCliente,
    onContact,
    onReschedule,
    onRegisterCall,
    initialView = 'mes',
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

    // No celular a grade de 7 colunas não cabe: Mês e Semana viram o dia com a faixa de dias.
    const visao: Visao = isPhone && (escolhida === 'mes' || escolhida === 'semana') ? 'dia' : escolhida;

    const todasTarefas = useMemo(
        () => getTarefas(clientes, notifications, fromChaveDia(today)),
        [clientes, notifications, today],
    );
    const todosFeitos = useMemo(() => getFeitos(clientes), [clientes]);
    const tarefas = useMemo(() => filtrarTarefas(todasTarefas, filtro, today), [todasTarefas, filtro, today]);
    const feitos = useMemo(() => filtrarFeitos(todosFeitos, filtro), [todosFeitos, filtro]);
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

    const alternarTom = (tom: Tom) =>
        setFiltro((current) => ({
            ...current,
            ocultos: current.ocultos.includes(tom)
                ? current.ocultos.filter((item) => item !== tom)
                : [...current.ocultos, tom],
        }));

    const janelaCliente = janela?.kind === 'tarefa' ? janela.tarefa.cliente : undefined;

    return (
        <>
            <Header aria-labelledby="planner-title">
                <Band>
                    <h2 id="planner-title" aria-live="polite">
                        {titulo(visao, cursor)}
                    </h2>
                    {visao !== 'lista' && (
                        <NavButtons>
                            <button type="button" onClick={() => move(-1)} aria-label="Anterior">
                                <ChevronLeft size={18} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setCursor(today);
                                    setSelected(today);
                                }}
                            >
                                Hoje
                            </button>
                            <button type="button" onClick={() => move(1)} aria-label="Próximo">
                                <ChevronRight size={18} aria-hidden="true" />
                            </button>
                        </NavButtons>
                    )}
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
                    <NovoAgendamento
                        type="button"
                        onClick={() => criar(visao === 'dia' ? cursor : undefined)}
                    >
                        <CalendarPlus size={18} aria-hidden="true" />
                        Novo agendamento
                    </NovoAgendamento>
                </Band>
                <Stats>
                    <Stat $tom="agendado">
                        <dt>A fazer hoje</dt>
                        <dd>
                            {todasTarefas.filter(({ dia }) => dia === today).length + atrasadasTodas.length}
                        </dd>
                    </Stat>
                    <Stat $tom="atrasado">
                        <dt>Atrasados</dt>
                        <dd>{atrasadasTodas.length}</dd>
                    </Stat>
                    <Stat $tom="feito">
                        <dt>Feitos hoje</dt>
                        <dd>{todosFeitos.filter(({ dia }) => dia === today).length}</dd>
                    </Stat>
                    <Stat $tom="previsto">
                        <dt>Agendados à frente</dt>
                        <dd>
                            {
                                todasTarefas.filter(({ tipo, dia }) => tipo === 'agendado' && dia > today)
                                    .length
                            }
                        </dd>
                    </Stat>
                </Stats>
                <Toolbar>
                    <Busca>
                        <Search size={16} aria-hidden="true" />
                        <input
                            type="search"
                            placeholder="Buscar cliente ou observação"
                            aria-label="Buscar na agenda"
                            value={filtro.busca}
                            onChange={({ target }) =>
                                setFiltro((current) => ({ ...current, busca: target.value }))
                            }
                        />
                    </Busca>
                    <Filtros role="group" aria-label="Mostrar na agenda">
                        {LEGENDA.map(({ tom, label }) => {
                            const off = filtro.ocultos.includes(tom);
                            return (
                                <FiltroTom
                                    key={tom}
                                    type="button"
                                    $tom={tom}
                                    $off={off}
                                    aria-pressed={!off}
                                    onClick={() => alternarTom(tom)}
                                >
                                    <Swatch $tom={tom} aria-hidden="true" />
                                    {label}
                                </FiltroTom>
                            );
                        })}
                    </Filtros>
                    <CanalSelect
                        aria-label="Filtrar por canal"
                        value={filtro.canal}
                        onChange={({ target }) =>
                            setFiltro((current) => ({
                                ...current,
                                canal: target.value as CanalRetorno | 'todos',
                            }))
                        }
                    >
                        <option value="todos">Todos os canais</option>
                        {CANAIS_RETORNO.map((canal) => (
                            <option key={canal} value={canal}>
                                {CANAL_RETORNO_LABEL[canal]}
                            </option>
                        ))}
                    </CanalSelect>
                    {filtroAtivo(filtro) && (
                        <ViewOption
                            type="button"
                            $active={false}
                            style={{ color: theme.colors.muted }}
                            onClick={() => setFiltro(FILTRO_VAZIO)}
                        >
                            <X size={14} aria-hidden="true" /> Limpar filtros
                        </ViewOption>
                    )}
                </Toolbar>
            </Header>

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
                    onCreate={criar}
                    {...acoes}
                />
            )}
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
                    onOpenDay={openDay}
                    onCreate={() => criar()}
                    {...acoes}
                />
            )}

            {/* Espaço para o botão fixo "Novo agendamento" não cobrir o último cartão no celular. */}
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

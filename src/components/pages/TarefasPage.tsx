import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas } from '../ui/tabela';
import { toast } from 'sonner';
import { Panel } from './TarefasPage.styles';
import { DateField } from '../ui/DateField';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { Checkbox } from '../ui/Checkbox';
import { InlineEdit } from '../ui/InlineEdit';
import { useEffect, useState } from 'react';
import {
    CheckCircle,
    Clock,
    ListTodo,
    Plus,
    Trash2,
    Calendar,
    MoreHorizontal,
    AlertTriangle,
    ChevronDown,
    Search,
    SlidersHorizontal,
    List,
    Table2,
    Columns3,
    ClipboardList,
    UserRound,
} from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { useStoredState } from '../../hooks/useStoredState';
import { useAgora } from '../../hooks/useAgora';
import { TASKS_STORAGE_KEY } from '../../services/storageNames';
import { getAgendadosVencidos, toChaveDia } from '../../utils/agenda';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import { Modal } from '../ui/Modal';
import { FichaCompleta } from '../clientes/FichaCompleta';
import { hasEmail } from '../../utils/clientes';

import { blank, parse, type Task, type Status } from '../../services/tasks';
const colunaTabela = criarColunas<Task>();
const statuses: Status[] = ['A fazer', 'Em andamento', 'Feito'];
const categories = [
    'Geral',
    'Retorno',
    'WhatsApp',
    'E-mail',
    'Ligação',
    'Especialistas',
    'Follow-up',
    'Administrativo',
];

export function TarefasPage({ clientes }: { clientes: Cliente[] }) {
    const [tasks, setTasks] = useStoredState(TASKS_STORAGE_KEY, parse);
    const agora = useAgora();
    const [toolbarMenu, setToolbarMenu] = useState<'more' | 'actions' | null>(null);
    const [bulkMode, setBulkMode] = useState(false);
    const [advanced, setAdvanced] = useState(false);
    const [chosen, setChosen] = useState<string[]>([]);
    const [focus, setFocus] = useState<string>();
    const [seconds, setSeconds] = useState(1500);
    const [running, setRunning] = useState(false);
    const ativo = running && seconds > 0;
    useEffect(() => {
        if (!ativo) return;
        const timer = window.setInterval(() => setSeconds((n) => Math.max(0, n - 1)), 1000);
        return () => window.clearInterval(timer);
    }, [ativo]);
    const [priority, setPriority] = useState('Todas');
    const [owner, setOwner] = useState('Todos');
    const [menu, setMenu] = useState<string>();
    const [filter, setFilter] = useState('Todas');
    const [query, setQuery] = useState('');
    const [view, setView] = useState('Lista');
    const [sort, setSort] = useState('Manual');
    const [category, setCategory] = useState('Todas');
    const [quick, setQuick] = useState('');
    const [draft, setDraft] = useState<Task>();
    const [selected, setSelected] = useState<string>();
    const [drag, setDrag] = useState<string>();
    const acoes = useAcoesClientes();
    const today = toChaveDia(agora);
    const returns = getAgendadosVencidos(clientes).filter((c) => c.status !== 'Sem contato');
    const current = clientes.find((c) => c.id === selected);
    const removeTask = (task: Task) => {
        const index = tasks.findIndex((t) => t.id === task.id);
        setTasks((old) => old.filter((t) => t.id !== task.id));
        setChosen((old) => old.filter((id) => id !== task.id));
        toast('Tarefa excluída', {
            duration: 10000,
            action: {
                label: 'Desfazer',
                onClick: () =>
                    setTasks((old) => {
                        if (old.some((t) => t.id === task.id)) return old;
                        const next = [...old];
                        next.splice(Math.max(0, index), 0, task);
                        return next;
                    }),
            },
        });
    };
    const late = (t: Task) => !t.done && !!t.date && t.date < today;
    const update = (id: string, patch: Partial<Task>) =>
        setTasks((old) => old.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    const move = (id: string, status: Status) =>
        update(id, { status, done: status === 'Feito', completedAt: status === 'Feito' ? today : undefined });
    const reorder = (id: string, target: string) => {
        if (id === target) return;
        setTasks((old) => {
            const next = [...old];
            const from = next.findIndex((t) => t.id === id),
                to = next.findIndex((t) => t.id === target);
            if (from < 0 || to < 0) return old;
            const [item] = next.splice(from, 1);
            next.splice(to, 0, item);
            return next;
        });
    };
    const visible = tasks.filter(
        (t) =>
            (filter === 'Arquivadas' ? !!t.archived : !t.archived) &&
            (filter === 'Arquivadas' ||
                filter === 'Todas' ||
                (filter === 'Hoje' && t.date === today) ||
                (filter === 'Próximas' && !t.done && t.date > today) ||
                (filter === 'Pendentes' && !t.done) ||
                (filter === 'Concluídas' && t.done) ||
                (filter === 'Atrasadas' && late(t))) &&
            (priority === 'Todas' || t.priority === priority) &&
            (owner === 'Todos' || t.owner === owner) &&
            (category === 'Todas' || t.category === category) &&
            [t.title, t.description, t.owner, t.category, clientes.find((c) => c.id === t.client)?.name]
                .join(' ')
                .toLowerCase()
                .includes(query.toLowerCase()),
    );
    if (sort === 'Prazo') visible.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
    if (sort === 'Prioridade')
        visible.sort(
            (a, b) =>
                ['Alta', 'Média', 'Baixa'].indexOf(a.priority) -
                ['Alta', 'Média', 'Baixa'].indexOf(b.priority),
        );
    const daily = tasks.filter((t) => !t.archived && t.date === today),
        completed = daily.filter((t) => t.done).length,
        progress = daily.length ? Math.round((completed / daily.length) * 100) : 0;
    const metrics = [
        {
            label: 'Total de tarefas',
            value: tasks.filter((t) => !t.archived).length,
            Icon: ClipboardList,
            color: '#c8102e',
        },
        {
            label: 'A fazer',
            value: tasks.filter((t) => !t.archived && t.status === 'A fazer').length,
            Icon: ListTodo,
            color: '#2563eb',
        },
        {
            label: 'Em andamento',
            value: tasks.filter((t) => !t.archived && t.status === 'Em andamento').length,
            Icon: Clock,
            color: '#d97706',
        },
        {
            label: 'Concluídas',
            value: tasks.filter((t) => !t.archived && t.done).length,
            Icon: CheckCircle,
            color: '#169653',
        },
        {
            label: 'Atrasadas',
            value: tasks.filter((t) => !t.archived && late(t)).length,
            Icon: AlertTriangle,
            color: '#dc2626',
        },
    ];
    const tabCount = (f: string) =>
        tasks.filter(
            (t) =>
                !t.archived &&
                (f === 'Todas' ||
                    (f === 'Hoje' && t.date === today) ||
                    (f === 'Próximas' && !t.done && t.date > today) ||
                    (f === 'Pendentes' && !t.done) ||
                    (f === 'Concluídas' && t.done)),
        ).length;
    const priorityPill = (t: Task) => (
        <span
            className={
                'visualpill ' + (t.priority === 'Alta' ? 'red' : t.priority === 'Baixa' ? 'green' : 'amber')
            }
        >
            {t.priority}
        </span>
    );
    const statusPill = (t: Task) => (
        <span
            className={
                'visualpill ' +
                (t.done ? 'green' : late(t) ? 'red' : t.status === 'Em andamento' ? 'amber' : 'blue')
            }
        >
            {t.done ? 'Concluída' : late(t) ? 'Atrasada' : t.status}
        </span>
    );
    const person = (t: Task) => (
        <span className="person">
            <span className={'avatar ' + (!t.owner ? 'none' : '')}>
                {t.owner ? (
                    t.owner
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                ) : (
                    <UserRound size={15} />
                )}
            </span>
            {t.owner || '—'}
        </span>
    );
    const dateCell = (t: Task) => (
        <span className={'datecell ' + (late(t) ? 'late' : t.date === today ? 'today' : '')}>
            <Calendar size={15} />
            {t.date ? new Date(t.date + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem prazo'}
        </span>
    );
    const actions = (t: Task) => (
        <div className="taskmenu">
            <button
                className="iconbutton"
                aria-label="Ações da tarefa"
                aria-expanded={menu === t.id}
                onClick={() => setMenu(menu === t.id ? undefined : t.id)}
            >
                <MoreHorizontal size={19} />
            </button>
            {menu === t.id && (
                <div className="menupopup">
                    <button
                        onClick={() => {
                            setDraft({ ...t });
                            setMenu(undefined);
                        }}
                    >
                        Editar detalhes
                    </button>
                    <button
                        onClick={() => {
                            setFocus(t.id);
                            setSeconds(1500);
                            setRunning(false);
                            setMenu(undefined);
                        }}
                    >
                        Modo foco
                    </button>
                    <button
                        onClick={() => {
                            update(t.id, { archived: !t.archived });
                            setMenu(undefined);
                        }}
                    >
                        {t.archived ? 'Restaurar' : 'Arquivar'}
                    </button>
                    {t.client && (
                        <button
                            onClick={() => {
                                setSelected(t.client);
                                setMenu(undefined);
                            }}
                        >
                            Ver cliente
                        </button>
                    )}
                    <select
                        aria-label="Status"
                        value={t.status}
                        onChange={(e) => {
                            move(t.id, e.target.value as Status);
                            setMenu(undefined);
                        }}
                    >
                        {statuses.map((s) => (
                            <option key={s}>{s}</option>
                        ))}
                    </select>
                    <button
                        className="late"
                        onClick={() => {
                            if (window.confirm('Excluir esta tarefa?')) removeTask(t);
                            setMenu(undefined);
                        }}
                    >
                        Excluir tarefa
                    </button>
                </div>
            )}
        </div>
    );
    const info = (t: Task) => (
        <>
            <InlineEdit
                value={t.title}
                onSave={(title) => setTasks((old) => old.map((x) => (x.id === t.id ? { ...x, title } : x)))}
            />
            <div className="tags">
                <span
                    className={
                        'priority ' +
                        (t.priority === 'Alta' ? 'high' : t.priority === 'Baixa' ? 'low' : 'medium')
                    }
                >
                    {t.priority}
                </span>
                <span className="category">{t.category}</span>
            </div>
            <small className={late(t) ? 'late' : ''}>
                <Calendar size={14} />{' '}
                {t.date ? new Date(t.date + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem prazo'} {t.time}
            </small>
            {t.subtasks.length > 0 && (
                <small>
                    {t.subtasks.filter((s) => s.done).length}/{t.subtasks.length} subtarefas
                </small>
            )}
            {t.owner && <small>Responsável: {t.owner}</small>}
        </>
    );
    const check = (t: Task) => (
        <input
            type="checkbox"
            aria-label={`Concluir ${t.title}`}
            checked={t.done}
            onChange={() => move(t.id, t.done ? 'A fazer' : 'Feito')}
        />
    );
    const card = (t: Task) => (
        <div
            className="item"
            key={t.id}
            draggable
            onDragStart={(e) => {
                setDrag(t.id);
                e.dataTransfer.setData('text/plain', t.id);
            }}
            onDragEnd={() => setDrag(undefined)}
            onDragOver={(e) => {
                if (view === 'Lista' && sort === 'Manual') e.preventDefault();
            }}
            onDrop={(e) => {
                if (view === 'Lista' && sort === 'Manual' && drag) {
                    e.preventDefault();
                    reorder(drag, t.id);
                    setDrag(undefined);
                }
            }}
        >
            <div className="checks">
                {bulkMode && (
                    <input
                        type="checkbox"
                        title="Selecionar para ação em massa"
                        aria-label={`Selecionar ${t.title}`}
                        checked={chosen.includes(t.id)}
                        onChange={(e) =>
                            setChosen((old) =>
                                e.target.checked ? [...old, t.id] : old.filter((id) => id !== t.id),
                            )
                        }
                    />
                )}{' '}
                {check(t)}
                {view === 'Lista' && sort === 'Manual' && <small title="Arraste para ordenar">⠿</small>}
            </div>
            <div className="detail">{info(t)}</div>
            {actions(t)}
        </div>
    );
    return (
        <Panel translate="no" className="notranslate">
            <div className="metrics">
                {metrics.map(({ label, value, Icon, color }) => (
                    <div className="card" key={label}>
                        <span className="metricicon" style={{ background: color + '15' }}>
                            <Icon size={24} style={{ color }} />
                        </span>
                        <div>
                            <small>{label}</small>
                            <strong>{value}</strong>
                        </div>
                    </div>
                ))}
                <div className="progresscard">
                    <div className="toolbar">
                        <h2>Progresso de hoje</h2>
                        <strong>{progress}%</strong>
                    </div>
                    <div className="progress">
                        <div style={{ width: `${progress}%` }} />
                    </div>
                    <small>
                        {completed} de {daily.length} tarefas com prazo hoje concluídas
                    </small>
                </div>
            </div>
            <div className="section">
                <div className="toolbar">
                    <h2>Minhas tarefas</h2>
                    <button className="primary" onClick={() => setDraft(blank())}>
                        <Plus size={18} /> Nova tarefa
                    </button>
                </div>
                <form
                    className="actions quick"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (!quick.trim()) return;
                        setTasks((old) => [...old, { ...blank(), title: quick.trim(), date: today }]);
                        setQuick('');
                        setFilter('Todas');
                        setQuery('');
                        setCategory('Todas');
                    }}
                >
                    <Plus className="quickplus" size={19} />
                    <input
                        aria-label="Criação rápida"
                        placeholder="Digite uma tarefa rápida e pressione Enter..."
                        value={quick}
                        onChange={(e) => setQuick(e.target.value)}
                    />
                    <kbd>↵ Enter</kbd>
                </form>
                <div
                    className="navtabs"
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') setToolbarMenu(null);
                    }}
                >
                    {['Todas', 'Hoje', 'Próximas', 'Pendentes', 'Concluídas'].map((f) => (
                        <button
                            key={f}
                            aria-pressed={filter === f}
                            className={filter === f ? 'active' : ''}
                            onClick={() => {
                                setFilter(f);
                                setToolbarMenu(null);
                            }}
                        >
                            {f}
                            <span className="count">{tabCount(f)}</span>
                        </button>
                    ))}
                    <div className="toolmenu">
                        <button
                            aria-expanded={toolbarMenu === 'more'}
                            className={['Atrasadas', 'Arquivadas'].includes(filter) ? 'active' : ''}
                            onClick={() => setToolbarMenu(toolbarMenu === 'more' ? null : 'more')}
                        >
                            {['Atrasadas', 'Arquivadas'].includes(filter) ? filter : 'Mais'}{' '}
                            <ChevronDown size={14} />
                        </button>
                        {toolbarMenu === 'more' && (
                            <div className="menupopup">
                                {['Atrasadas', 'Arquivadas'].map((f) => (
                                    <button
                                        key={f}
                                        onClick={() => {
                                            setFilter(f);
                                            setToolbarMenu(null);
                                        }}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <div
                    className="tools"
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') setToolbarMenu(null);
                    }}
                >
                    <div className="searchbox">
                        <Search size={17} />
                        <input
                            aria-label="Buscar tarefas"
                            placeholder="Buscar tarefas..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <button
                        className="quiet"
                        type="button"
                        aria-expanded={advanced}
                        onClick={() => {
                            setAdvanced(!advanced);
                            setToolbarMenu(null);
                        }}
                    >
                        <SlidersHorizontal size={16} /> Filtros
                        {(category !== 'Todas' ||
                            priority !== 'Todas' ||
                            owner !== 'Todos' ||
                            sort !== 'Manual') && <span className="filterdot" />}
                    </button>
                    <div className="viewgroup" role="group" aria-label="Visualização">
                        {[
                            { v: 'Lista', Icon: List },
                            { v: 'Tabela', Icon: Table2 },
                            { v: 'Kanban', Icon: Columns3 },
                        ].map(({ v, Icon }) => (
                            <button
                                key={v}
                                title={v}
                                aria-label={v}
                                aria-pressed={view === v}
                                className={view === v ? 'active' : ''}
                                onClick={() => setView(v)}
                            >
                                <Icon size={19} />
                            </button>
                        ))}
                    </div>
                    <div className="toolmenu">
                        <button
                            className="quiet"
                            title="Mais ações"
                            aria-label="Mais ações"
                            aria-expanded={toolbarMenu === 'actions'}
                            onClick={() => setToolbarMenu(toolbarMenu === 'actions' ? null : 'actions')}
                        >
                            <MoreHorizontal size={21} />
                        </button>
                        {toolbarMenu === 'actions' && (
                            <div className="menupopup">
                                <button
                                    onClick={() => {
                                        setBulkMode(!bulkMode);
                                        setChosen([]);
                                        setToolbarMenu(null);
                                    }}
                                >
                                    {bulkMode ? 'Cancelar seleção' : 'Selecionar tarefas'}
                                </button>
                            </div>
                        )}
                    </div>
                    {bulkMode && (
                        <button
                            className="quiet"
                            onClick={() => {
                                setBulkMode(false);
                                setChosen([]);
                            }}
                        >
                            Cancelar seleção
                        </button>
                    )}
                    {advanced && (
                        <div className="advanced">
                            <select
                                aria-label="Categoria"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                {['Todas', ...new Set([...categories, ...tasks.map((t) => t.category)])].map(
                                    (c) => (
                                        <option key={c}>{c}</option>
                                    ),
                                )}
                            </select>
                            <select
                                aria-label="Prioridade"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                            >
                                {['Todas', 'Alta', 'Média', 'Baixa'].map((p) => (
                                    <option key={p} value={p}>
                                        {p === 'Todas' ? 'Prioridade: todas' : p}
                                    </option>
                                ))}
                            </select>
                            <select
                                aria-label="Responsável"
                                value={owner}
                                onChange={(e) => setOwner(e.target.value)}
                            >
                                {['Todos', ...new Set(tasks.map((t) => t.owner).filter(Boolean))].map((o) => (
                                    <option key={o}>{o}</option>
                                ))}
                            </select>
                            <select
                                aria-label="Ordenação"
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                            >
                                {['Manual', 'Prazo', 'Prioridade'].map((s) => (
                                    <option key={s}>{s}</option>
                                ))}
                            </select>
                            <button
                                onClick={() => {
                                    setCategory('Todas');
                                    setPriority('Todas');
                                    setOwner('Todos');
                                    setSort('Manual');
                                }}
                            >
                                Limpar filtros
                            </button>
                        </div>
                    )}
                </div>
                <div style={{ height: 12 }} />
                {chosen.length > 0 && (
                    <div className="bulk actions">
                        <strong>{chosen.length} selecionadas</strong>
                        <button
                            onClick={() => {
                                setTasks((old) =>
                                    old.map((t) =>
                                        chosen.includes(t.id)
                                            ? { ...t, done: true, status: 'Feito', completedAt: today }
                                            : t,
                                    ),
                                );
                                setChosen([]);
                            }}
                        >
                            Concluir selecionadas
                        </button>
                        <button
                            onClick={() => {
                                setTasks((old) =>
                                    old.map((t) => (chosen.includes(t.id) ? { ...t, archived: true } : t)),
                                );
                                setChosen([]);
                            }}
                        >
                            Arquivar selecionadas
                        </button>
                        <button onClick={() => setChosen([])}>Limpar seleção</button>
                    </div>
                )}
                {view === 'Lista' ? (
                    visible.map(card)
                ) : view === 'Tabela' ? (
                    <div className="tablewrap">
                        <TabelaDados
                            columns={[
                                colunaTabela.display({
                                    id: 'col0',
                                    header: 'Concluir',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return (
                                            <>
                                                <div className="checks">
                                                    {bulkMode && (
                                                        <input
                                                            type="checkbox"
                                                            aria-label={`Selecionar ${t.title}`}
                                                            checked={chosen.includes(t.id)}
                                                            onChange={(e) =>
                                                                setChosen((old) =>
                                                                    e.target.checked
                                                                        ? [...old, t.id]
                                                                        : old.filter((id) => id !== t.id),
                                                                )
                                                            }
                                                        />
                                                    )}{' '}
                                                    {check(t)}
                                                </div>
                                            </>
                                        );
                                    },
                                }),
                                colunaTabela.display({
                                    id: 'col1',
                                    header: 'Tarefa',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return (
                                            <>
                                                <InlineEdit
                                                    value={t.title}
                                                    onSave={(title) =>
                                                        setTasks((old) =>
                                                            old.map((x) =>
                                                                x.id === t.id ? { ...x, title } : x,
                                                            ),
                                                        )
                                                    }
                                                />
                                                <small>{t.category}</small>
                                            </>
                                        );
                                    },
                                }),
                                colunaTabela.display({
                                    id: 'col2',
                                    header: 'Prioridade',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return <>{priorityPill(t)}</>;
                                    },
                                }),
                                colunaTabela.display({
                                    id: 'col3',
                                    header: 'Prazo',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return <>{dateCell(t)}</>;
                                    },
                                }),
                                colunaTabela.display({
                                    id: 'col4',
                                    header: 'Responsável',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return <>{person(t)}</>;
                                    },
                                }),
                                colunaTabela.display({
                                    id: 'col5',
                                    header: 'Status',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return <>{statusPill(t)}</>;
                                    },
                                }),
                                colunaTabela.display({
                                    id: 'col6',
                                    header: 'Ações',
                                    cell: ({ row }) => {
                                        const t = row.original;
                                        return <>{actions(t)}</>;
                                    },
                                }),
                            ]}
                            data={visible}
                            getRowId={(row) => row.id}
                            pageSize={15}
                            itemLabel="tarefas"
                            freezeLastColumn
                        />
                    </div>
                ) : (
                    <div className="columns">
                        {([...statuses, 'Atrasadas'] as const).map((s) => (
                            <div
                                className="column"
                                data-stage={s}
                                key={s}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    if (drag && s !== 'Atrasadas') move(drag, s);
                                    setDrag(undefined);
                                }}
                            >
                                <h2>
                                    {s === 'Atrasadas' ? (
                                        <AlertTriangle size={17} />
                                    ) : s === 'Feito' ? (
                                        <CheckCircle size={17} />
                                    ) : s === 'Em andamento' ? (
                                        <Clock size={17} />
                                    ) : (
                                        <ListTodo size={17} />
                                    )}{' '}
                                    {s === 'Feito' ? 'Concluídas' : s} ·{' '}
                                    {
                                        visible.filter((t) =>
                                            s === 'Atrasadas' ? late(t) : t.status === s && !late(t),
                                        ).length
                                    }
                                </h2>
                                {visible
                                    .filter((t) => (s === 'Atrasadas' ? late(t) : t.status === s && !late(t)))
                                    .map(card)}
                                {s !== 'Atrasadas' && (
                                    <button
                                        className="columnadd"
                                        onClick={() =>
                                            setDraft({
                                                ...blank(),
                                                status: s,
                                                done: s === 'Feito',
                                                completedAt: s === 'Feito' ? today : undefined,
                                            })
                                        }
                                    >
                                        <Plus size={15} /> Nova tarefa
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
                {!visible.length && (
                    <div className="empty">
                        <ListTodo size={32} />
                        <h2>Nenhuma tarefa encontrada</h2>
                        <small>Crie uma atividade ou ajuste os filtros.</small>
                    </div>
                )}
            </div>
            <details className="section returns" open={returns.length > 0 || undefined}>
                <summary>
                    <Calendar size={19} /> Retornos da agenda · {returns.length}
                    <ChevronDown size={17} />
                </summary>
                {returns.map((c) => (
                    <div className="item" key={c.id}>
                        <div className="detail">
                            <strong>{c.name}</strong>
                            <small>{c.followUpNote || c.response || 'Retorno previsto'}</small>
                        </div>
                        <button onClick={() => setSelected(c.id)}>Ver ficha</button>
                        <button onClick={() => acoes.contact(c)}>Contatar</button>
                    </div>
                ))}
                {!returns.length && <small>Nenhum retorno pendente.</small>}
            </details>
            {focus && (
                <Modal
                    title="Modo foco"
                    onClose={() => {
                        setFocus(undefined);
                        setRunning(false);
                    }}
                >
                    <Panel translate="no">
                        <div className="focus">
                            <h2>{tasks.find((t) => t.id === focus)?.title}</h2>
                            <strong>
                                {String(Math.floor(seconds / 60)).padStart(2, '0')}:
                                {String(seconds % 60).padStart(2, '0')}
                            </strong>
                            <div className="actions">
                                <button
                                    className="primary"
                                    disabled={seconds === 0}
                                    onClick={() => setRunning(!ativo)}
                                >
                                    {ativo ? 'Pausar' : 'Iniciar'}
                                </button>
                                <button
                                    onClick={() => {
                                        setRunning(false);
                                        setSeconds(1500);
                                    }}
                                >
                                    Reiniciar
                                </button>
                                <button
                                    onClick={() => {
                                        move(focus, 'Feito');
                                        setFocus(undefined);
                                        setRunning(false);
                                    }}
                                >
                                    Concluir tarefa
                                </button>
                            </div>
                        </div>
                    </Panel>
                </Modal>
            )}
            {draft && (
                <Modal
                    drawer
                    title={tasks.some((t) => t.id === draft.id) ? 'Editar tarefa' : 'Nova tarefa'}
                    onClose={() => setDraft(undefined)}
                >
                    <Panel>
                        <form
                            className="editor"
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (!draft.title.trim()) return;
                                setTasks((old) =>
                                    old.some((t) => t.id === draft.id)
                                        ? old.map((t) =>
                                              t.id === draft.id ? { ...draft, title: draft.title.trim() } : t,
                                          )
                                        : [...old, { ...draft, title: draft.title.trim() }],
                                );
                                setDraft(undefined);
                            }}
                        >
                            <TextField
                                label="Título"
                                required
                                value={draft.title}
                                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                            />
                            <label>
                                Descrição
                                <textarea
                                    rows={3}
                                    value={draft.description}
                                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                                />
                            </label>
                            <div className="formgrid">
                                <SelectField
                                    label="Prioridade"
                                    value={draft.priority}
                                    onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
                                >
                                    {['Alta', 'Média', 'Baixa'].map((p) => (
                                        <option key={p}>{p}</option>
                                    ))}
                                </SelectField>
                                <label>
                                    Categoria
                                    <input
                                        list="task-categories"
                                        value={draft.category}
                                        onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                                    />
                                    <datalist id="task-categories">
                                        {[...new Set([...categories, ...tasks.map((t) => t.category)])].map(
                                            (c) => (
                                                <option key={c} value={c} />
                                            ),
                                        )}
                                    </datalist>
                                </label>
                                <DateField
                                    label="Prazo"
                                    value={draft.date}
                                    onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                                />
                                <label>
                                    Horário
                                    <input
                                        type="time"
                                        value={draft.time}
                                        onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                                    />
                                </label>
                                <label>
                                    Cliente
                                    <select
                                        value={draft.client}
                                        onChange={(e) => setDraft({ ...draft, client: e.target.value })}
                                    >
                                        <option value="">Sem cliente</option>
                                        {clientes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Responsável
                                    <input
                                        value={draft.owner}
                                        onChange={(e) => setDraft({ ...draft, owner: e.target.value })}
                                    />
                                </label>
                            </div>
                            <h2>Subtarefas</h2>
                            {draft.subtasks.map((s) => (
                                <div className="actions quick" key={s.id}>
                                    <Checkbox
                                        style={{ flex: 'none', minWidth: 0 }}
                                        checked={s.done}
                                        aria-label="Concluir subtarefa"
                                        onChange={(e) =>
                                            setDraft({
                                                ...draft,
                                                subtasks: draft.subtasks.map((x) =>
                                                    x.id === s.id ? { ...x, done: e.target.checked } : x,
                                                ),
                                            })
                                        }
                                    />
                                    <input
                                        aria-label="Título da subtarefa"
                                        required
                                        value={s.title}
                                        onChange={(e) =>
                                            setDraft({
                                                ...draft,
                                                subtasks: draft.subtasks.map((x) =>
                                                    x.id === s.id ? { ...x, title: e.target.value } : x,
                                                ),
                                            })
                                        }
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDraft({
                                                ...draft,
                                                subtasks: draft.subtasks.filter((x) => x.id !== s.id),
                                            })
                                        }
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() =>
                                    setDraft({
                                        ...draft,
                                        subtasks: [
                                            ...draft.subtasks,
                                            { id: crypto.randomUUID(), title: '', done: false },
                                        ],
                                    })
                                }
                            >
                                <Plus size={16} /> Adicionar subtarefa
                            </button>
                            <div className="actions">
                                <button type="button" onClick={() => setDraft(undefined)}>
                                    Cancelar
                                </button>
                                <button className="primary" type="submit">
                                    Salvar tarefa
                                </button>
                            </div>
                        </form>
                    </Panel>
                </Modal>
            )}
            {current && (
                <Modal drawer title="Perfil do cliente" onClose={() => setSelected(undefined)}>
                    <FichaCompleta
                        key={current.id}
                        inDrawer
                        cliente={current}
                        isPhoneTaken={(phone, id) => clientes.some((c) => c.id !== id && c.phone === phone)}
                        isEmailTaken={(email, id) => clientes.some((c) => c.id !== id && hasEmail(c, email))}
                        onBack={() => setSelected(undefined)}
                    />
                </Modal>
            )}
        </Panel>
    );
}

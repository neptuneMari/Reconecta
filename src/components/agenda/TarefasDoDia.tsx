import { CalendarCheck, CheckCircle, Clock, ListTodo, ChevronRight } from 'lucide-react';
import styled from 'styled-components';
import type { Cliente } from '../../types/cliente';
import { TASKS_STORAGE_KEY } from '../../services/storageNames';
import { useEffect, useState } from 'react';

type TarefaAgenda = {
    id: string;
    title: string;
    date: string;
    time?: string;
    client?: string;
    priority?: string;
    done?: boolean;
    archived?: boolean;
};
const key = TASKS_STORAGE_KEY;
const ler = (): TarefaAgenda[] => {
    try {
        const dados: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
        return Array.isArray(dados)
            ? dados.filter(
                  (t) =>
                      t &&
                      typeof t.id === 'string' &&
                      typeof t.title === 'string' &&
                      typeof t.date === 'string',
              )
            : [];
    } catch {
        return [];
    }
};
const Panel = styled.section`
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.surface};
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
    header,
    .task {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    header {
        flex-wrap: wrap;
    }
    h2 {
        font-size: 15px;
        margin: 0;
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
    }
    .grow {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }
    .icon {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: light-dark(#ede9fe, #35244d);
        color: light-dark(#7c3aed, #c4b5fd);
        flex: none;
    }
    .task {
        padding: 12px 0;
        border-top: 1px solid ${({ theme }) => theme.colors.border};
        flex-wrap: wrap;
    }
    .task:first-of-type {
        margin-top: 12px;
    }
    .task small {
        display: block;
        margin-top: 4px;
    }
    .priority {
        font-size: 12px;
        border-radius: 999px;
        padding: 4px 8px;
        background: light-dark(#fef3c7, #422f12);
        color: light-dark(#92400e, #fcd34d);
    }
    .priority.high {
        background: light-dark(#fee2e2, #482024);
        color: light-dark(#b91c1c, #fca5a5);
    }
    .priority.low {
        background: light-dark(#dcfce7, #173622);
        color: light-dark(#166534, #86efac);
    }
    .link {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        color: inherit;
        background: transparent;
        border: 0;
        font: inherit;
        font-size: 13px;
        cursor: pointer;
        text-decoration: none;
    }
    .link:hover {
        text-decoration: underline;
    }
    .progress {
        height: 5px;
        background: ${({ theme }) => theme.colors.border};
        border-radius: 999px;
        overflow: hidden;
        margin: 12px 0;
    }
    .progress span {
        display: block;
        height: 100%;
        background: #16a34a;
        transition: width 0.2s ease;
    }
    details summary {
        cursor: pointer;
        font-size: 13px;
        color: ${({ theme }) => theme.colors.muted};
    }
`;
export function TarefasDoDia({
    day,
    clientes,
    onOpenCliente,
}: {
    day: string;
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
}) {
    const [tasks, setTasks] = useState(ler);
    useEffect(() => {
        const refresh = () => setTasks(ler());
        window.addEventListener('storage', refresh);
        window.addEventListener('focus', refresh);
        return () => {
            window.removeEventListener('storage', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, []);
    const items = tasks
        .filter((t) => !t.archived && t.date === day)
        .sort(
            (a, b) =>
                Number(!!a.done) - Number(!!b.done) || (a.time || '99:99').localeCompare(b.time || '99:99'),
        );
    const done = items.filter((t) => t.done).length;
    return (
        <Panel aria-label="Tarefas com prazo no dia selecionado">
            <header>
                <span className="icon">
                    <ListTodo size={20} />
                </span>
                <div className="grow">
                    <h2>Tarefas do dia</h2>
                    <small>
                        {new Date(day + 'T12:00:00').toLocaleDateString('pt-BR')} · {done} de {items.length}{' '}
                        concluídas
                    </small>
                </div>
                <a className="link" href="#/tarefas">
                    Ver tarefas <ChevronRight size={16} />
                </a>
            </header>
            {items.length ? (
                <>
                    <div
                        className="progress"
                        role="progressbar"
                        aria-label="Tarefas concluídas"
                        aria-valuenow={done}
                        aria-valuemin={0}
                        aria-valuemax={items.length}
                    >
                        <span style={{ width: `${(done / items.length) * 100}%` }} />
                    </div>
                    <details open>
                        <summary>
                            {items.length - done} pendentes · {done} concluídas
                        </summary>
                        {items.map((t) => {
                            const cliente = clientes.find((c) => c.id === t.client);
                            return (
                                <div className="task" key={t.id}>
                                    {t.done ? (
                                        <CheckCircle size={19} color="#16a34a" />
                                    ) : (
                                        <Clock size={19} color="#8b5cf6" />
                                    )}
                                    <div className="grow">
                                        <strong>{t.title}</strong>
                                        <small>
                                            {t.time || 'Sem horário'} · {t.done ? 'Concluída' : 'Pendente'}
                                        </small>
                                        {cliente && (
                                            <button
                                                type="button"
                                                className="link"
                                                onClick={() => onOpenCliente(cliente.id)}
                                            >
                                                {cliente.name}
                                                <ChevronRight size={14} />
                                            </button>
                                        )}
                                    </div>
                                    {t.priority && (
                                        <span
                                            className={`priority ${t.priority === 'Alta' ? 'high' : t.priority === 'Baixa' ? 'low' : ''}`}
                                        >
                                            {t.priority}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </details>
                </>
            ) : (
                <small style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
                    <CalendarCheck size={16} /> Nenhuma tarefa com prazo neste dia.
                </small>
            )}
        </Panel>
    );
}

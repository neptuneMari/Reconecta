import { DateField } from '../../ui/DateField';
import { IconButton } from '../../ui/IconButton';
import { useEffect, useState } from 'react';
import { ListTodo, Pencil } from 'lucide-react';
import styled from 'styled-components';
import { toast } from 'sonner';
import { TASKS_STORAGE_KEY } from '../../../services/storageNames';
import { blank, parse, type Task } from '../../../services/tasks';
import { reportStorageWrite } from '../../../services/storageHealth';
import { toChaveDia } from '../../../utils/agenda';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
const Form = styled.form`
    display: grid;
    gap: 10px;
    margin-top: 12px;
    label {
        display: grid;
        gap: 5px;
    }
    input {
        min-width: 0;
        width: 100%;
        padding: 8px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.surface};
        color: inherit;
    }
`;
const Item = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    overflow-wrap: anywhere;
    .body {
        flex: 1;
        min-width: 0;
    }
    small {
        display: block;
        color: ${({ theme }) => theme.colors.muted};
    }
    button {
        background: transparent;
        border: 0;
        color: inherit;
        cursor: pointer;
        padding: 8px;
    }
    input {
        accent-color: #16a34a;
    }
`;
const read = () => {
    try {
        return parse(localStorage.getItem(TASKS_STORAGE_KEY));
    } catch {
        return [];
    }
};
export function TarefasCliente({ id }: { id: string }) {
    const [tasks, setTasks] = useState(read);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [editing, setEditing] = useState<string | null>(null);
    useEffect(() => {
        const refresh = (e: StorageEvent) => {
            if (e.key === null || e.key === TASKS_STORAGE_KEY) setTasks(read());
        };
        const focus = () => setTasks(read());
        window.addEventListener('storage', refresh);
        window.addEventListener('focus', focus);
        return () => {
            window.removeEventListener('storage', refresh);
            window.removeEventListener('focus', focus);
        };
    }, []);
    const items = tasks.filter((t) => t.client === id && !t.archived);
    const write = (change: (existing: Task[]) => Task[]) => {
        try {
            const raw = localStorage.getItem(TASKS_STORAGE_KEY);
            const existing = raw === null ? [] : JSON.parse(raw);
            if (!Array.isArray(existing)) throw new Error('Invalid tasks');
            const serialized = JSON.stringify(change(existing));
            localStorage.setItem(TASKS_STORAGE_KEY, serialized);
            reportStorageWrite(TASKS_STORAGE_KEY, true);
            window.dispatchEvent(
                new StorageEvent('storage', {
                    key: TASKS_STORAGE_KEY,
                    newValue: serialized,
                    storageArea: localStorage,
                }),
            );
            setTasks(parse(serialized));
            return true;
        } catch {
            reportStorageWrite(TASKS_STORAGE_KEY, false);
            toast.error('Não foi possível salvar a tarefa');
            return false;
        }
    };
    const patch = (taskId: string, changes: Partial<Task>) =>
        write((existing) => {
            if (!existing.some((t) => t?.id === taskId && t.client === id && !t.archived))
                throw new Error('Task missing');
            return existing.map((t) => (t?.id === taskId ? { ...t, ...changes } : t));
        });
    const reset = () => {
        setEditing(null);
        setTitle('');
        setDate('');
    };
    return (
        <Card>
            <h3>
                <ListTodo size={17} /> Tarefas vinculadas
            </h3>
            <small>
                {items.filter((t) => !t.done).length} pendentes · {items.filter((t) => t.done).length}{' '}
                concluídas
            </small>
            {items.map((t) => (
                <Item key={t.id}>
                    <input
                        type="checkbox"
                        checked={t.done}
                        aria-label={`${t.done ? 'Reabrir' : 'Concluir'} ${t.title}`}
                        onChange={(e) => {
                            const done = e.target.checked;
                            if (
                                patch(t.id, {
                                    done,
                                    status: done ? 'Feito' : 'A fazer',
                                    completedAt: done ? toChaveDia(new Date()) : undefined,
                                })
                            )
                                toast.success(done ? 'Tarefa concluída' : 'Tarefa reaberta');
                        }}
                    />
                    <div className="body">
                        <strong style={{ textDecoration: t.done ? 'line-through' : undefined }}>
                            {t.title}
                        </strong>
                        <small>
                            {t.done ? 'Concluída' : t.status}
                            {t.date ? ` · ${t.date.split('-').reverse().join('/')}` : ''}
                        </small>
                    </div>
                    <IconButton
                        label={`Editar ${t.title}`}
                        onClick={() => {
                            setEditing(t.id);
                            setTitle(t.title);
                            setDate(t.date);
                        }}
                    >
                        <Pencil size={16} aria-hidden="true" />
                    </IconButton>
                </Item>
            ))}
            <Form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!title.trim()) return;
                    const ok = editing
                        ? patch(editing, { title: title.trim(), date })
                        : write((existing) => [
                              ...existing,
                              { ...blank(), client: id, title: title.trim(), date },
                          ]);
                    if (ok) {
                        toast.success(editing ? 'Tarefa atualizada' : 'Tarefa criada');
                        reset();
                    }
                }}
            >
                <label>
                    {editing ? 'Editar tarefa' : 'Nova tarefa'}
                    <input
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Ex.: acompanhar proposta"
                    />
                </label>
                <DateField label="Prazo (opcional)" value={date} onChange={(e) => setDate(e.target.value)} />
                <Button type="submit">{editing ? 'Salvar alterações' : 'Adicionar tarefa'}</Button>
                {editing && (
                    <Button type="button" onClick={reset}>
                        Cancelar
                    </Button>
                )}
            </Form>
        </Card>
    );
}

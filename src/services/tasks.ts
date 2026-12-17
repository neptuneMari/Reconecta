export type Status = 'A fazer' | 'Em andamento' | 'Feito';
export type Task = {
    id: string;
    title: string;
    date: string;
    done: boolean;
    priority: string;
    status: Status;
    category: string;
    description: string;
    time: string;
    client: string;
    owner: string;
    subtasks: { id: string; title: string; done: boolean }[];
    archived?: boolean;
    completedAt?: string;
};
const defaults = (): Omit<Task, 'id'> => ({
    title: '',
    date: '',
    done: false,
    priority: 'Média',
    status: 'A fazer',
    category: 'Geral',
    description: '',
    time: '',
    client: '',
    owner: '',
    subtasks: [],
});
export const blank = (): Task => ({ ...defaults(), id: crypto.randomUUID() });
const record = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
const string = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);
export const parse = (raw: string | null): Task[] => {
    try {
        const data: unknown = JSON.parse(raw ?? '[]');
        if (!Array.isArray(data)) return [];
        return data
            .filter(record)
            .filter((t) => typeof t.id === 'string' && typeof t.title === 'string')
            .map((t) => ({
                ...defaults(),
                id: string(t.id),
                title: string(t.title),
                date: string(t.date),
                done: t.done === true,
                priority: t.priority === 'Normal' ? 'Média' : string(t.priority, 'Média'),
                status: t.done === true ? 'Feito' : t.status === 'Em andamento' ? 'Em andamento' : 'A fazer',
                category: string(t.category, 'Geral'),
                description: string(t.description),
                time: string(t.time),
                client: string(t.client),
                owner: string(t.owner),
                archived: t.archived === true ? true : undefined,
                completedAt: typeof t.completedAt === 'string' ? t.completedAt : undefined,
                subtasks: Array.isArray(t.subtasks)
                    ? t.subtasks
                          .filter(record)
                          .filter((s) => typeof s.id === 'string' && typeof s.title === 'string')
                          .map((s) => ({ id: string(s.id), title: string(s.title), done: s.done === true }))
                    : [],
            }));
    } catch {
        return [];
    }
};

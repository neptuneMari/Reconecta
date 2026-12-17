import { useEffect, useState } from 'react';
import { parse } from '../services/tasks';
import { TASKS_STORAGE_KEY } from '../services/storageNames';

const read = () => {
    try {
        return parse(localStorage.getItem(TASKS_STORAGE_KEY));
    } catch {
        return [];
    }
};

export function useTarefasLocais() {
    const [tasks, setTasks] = useState(read);
    useEffect(() => {
        const refresh = () => setTasks(read());
        const storage = (event: StorageEvent) => {
            if (event.key === null || event.key === TASKS_STORAGE_KEY) refresh();
        };
        window.addEventListener('storage', storage);
        window.addEventListener('focus', refresh);
        return () => {
            window.removeEventListener('storage', storage);
            window.removeEventListener('focus', refresh);
        };
    }, []);
    return tasks;
}

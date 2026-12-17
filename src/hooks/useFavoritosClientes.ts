import { storageKey } from '../services/storageNames';
import { useStoredState } from './useStoredState';

const parseIds = (raw: string | null): string[] => {
    try {
        const value: unknown = JSON.parse(raw ?? '[]');
        return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
};

export const useFavoritosClientes = () => useStoredState(storageKey('clientes-favoritos'), parseIds);

import { useEffect, useState } from 'react';
import { hashDaView, viewDoHash, type AppView } from '../components/layout/navegacao';
import type { FiltroClientes } from '../utils/filtrosClientes';

const viewInicial = (): AppView =>
    typeof window === 'undefined' ? 'inicio' : viewDoHash(window.location.hash);

export const useNavegacao = () => {
    const [view, setView] = useState<AppView>(viewInicial);
    const [query, setQuery] = useState('');
    const [filtroClientes, setFiltroClientes] = useState<FiltroClientes>('Todos');
    const [sinalFiltroClientes, setSinalFiltroClientes] = useState(0);
    const [clienteSelecionadoId, setClienteSelecionadoId] = useState<string>();

    useEffect(() => {
        const handleHash = () => setView(viewDoHash(window.location.hash));
        window.addEventListener('hashchange', handleHash);
        return () => window.removeEventListener('hashchange', handleHash);
    }, []);

    const showView = (next: AppView) => {
        setView(next);
        // Mantém o resto do endereço (ex.: ?demo) e só troca a parte da página.
        if (viewDoHash(window.location.hash) !== next) window.history.pushState(null, '', hashDaView(next));
    };

    const navigate = (next: AppView) => {
        showView(next);
        window.scrollTo({ top: 0 });
    };

    const resetListaClientes = (filter: FiltroClientes = 'Todos', clienteId?: string) => {
        setFiltroClientes(filter);
        setSinalFiltroClientes((signal) => signal + 1);
        setClienteSelecionadoId(clienteId);
    };

    const openClientes = (filter: FiltroClientes, clienteId?: string) => {
        resetListaClientes(filter, clienteId);
        setQuery('');
        navigate('clientes');
    };

    const navigateFromMenu = (next: AppView) => {
        if (next === 'clientes' && view !== 'clientes') resetListaClientes();
        navigate(next);
    };

    const changeQuery = (value: string) => {
        setQuery(value);
        if (!value.trim() || view === 'clientes') return;

        setFiltroClientes('Todos');
        navigate('clientes');
    };

    return {
        view,
        query,
        filtroClientes,
        sinalFiltroClientes,
        clienteSelecionadoId,
        showView,
        navigate,
        navigateFromMenu,
        openClientes,
        changeQuery,
        clearQuery: () => setQuery(''),
        setFiltroClientes,
        selectCliente: setClienteSelecionadoId,
    };
};

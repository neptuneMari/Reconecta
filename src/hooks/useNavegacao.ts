import { useState } from 'react';
import type { AppView } from '../components/layout/Sidebar';
import type { FiltroClientes } from '../utils/filtrosClientes';

export const useNavegacao = () => {
    const [view, setView] = useState<AppView>('inicio');
    const [query, setQuery] = useState('');
    const [filtroClientes, setFiltroClientes] = useState<FiltroClientes>('Todos');
    const [sinalFiltroClientes, setSinalFiltroClientes] = useState(0);
    const [clienteSelecionadoId, setClienteSelecionadoId] = useState<string>();

    const navigate = (next: AppView) => {
        setView(next);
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
        showView: setView,
        navigate,
        navigateFromMenu,
        openClientes,
        changeQuery,
        clearQuery: () => setQuery(''),
        setFiltroClientes,
        selectCliente: setClienteSelecionadoId,
    };
};

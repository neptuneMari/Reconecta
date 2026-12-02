import { useState } from 'react';
import type { AppView } from '../components/layout/Sidebar';
import type { ClientsFilter } from '../utils/clientFilters';

export const useAppNavigation = () => {
    const [view, setView] = useState<AppView>('inicio');
    const [query, setQuery] = useState('');
    const [clientsFilter, setClientsFilter] = useState<ClientsFilter>('Todos');
    const [clientsFilterSignal, setClientsFilterSignal] = useState(0);
    const [selectedClientId, setSelectedClientId] = useState<string>();

    const navigate = (next: AppView) => {
        setView(next);
        window.scrollTo({ top: 0 });
    };

    const resetClientsList = (filter: ClientsFilter = 'Todos', clientId?: string) => {
        setClientsFilter(filter);
        setClientsFilterSignal((signal) => signal + 1);
        setSelectedClientId(clientId);
    };

    const openClients = (filter: ClientsFilter, clientId?: string) => {
        resetClientsList(filter, clientId);
        setQuery('');
        navigate('clientes');
    };

    const navigateFromMenu = (next: AppView) => {
        if (next === 'clientes' && view !== 'clientes') resetClientsList();
        navigate(next);
    };

    const changeQuery = (value: string) => {
        setQuery(value);
        if (!value.trim() || view === 'clientes') return;

        setClientsFilter('Todos');
        navigate('clientes');
    };

    return {
        view,
        query,
        clientsFilter,
        clientsFilterSignal,
        selectedClientId,
        showView: setView,
        navigate,
        navigateFromMenu,
        openClients,
        changeQuery,
        clearQuery: () => setQuery(''),
        setClientsFilter,
        selectClient: setSelectedClientId,
    };
};

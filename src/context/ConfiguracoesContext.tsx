import { useCallback, useMemo, type ReactNode } from 'react';
import { CONFIGURACOES_PADRAO } from '../config';
import { useStoredState } from '../hooks/useStoredState';
import type { Configuracoes } from '../types/configuracoes';
import { migrateConfiguracoes } from '../utils/configuracoes';
import { storageKey } from '../services/storageNames';
import { ConfiguracoesContext, type ConfiguracoesContextValue } from './useConfiguracoes';

const STORAGE_KEY = storageKey('configuracoes');

const parseConfiguracoes = (saved: string | null): Configuracoes =>
    saved ? migrateConfiguracoes(JSON.parse(saved) as Partial<Configuracoes>) : CONFIGURACOES_PADRAO;

export const ConfiguracoesProvider = ({ children }: { children: ReactNode }) => {
    const [configuracoes, setConfiguracoes] = useStoredState(STORAGE_KEY, parseConfiguracoes);

    const updateConfiguracoes = useCallback(
        (changes: Partial<Configuracoes>) => {
            setConfiguracoes((current) => ({ ...current, ...changes }));
        },
        [setConfiguracoes],
    );

    const resetConfiguracoes = useCallback(() => setConfiguracoes(CONFIGURACOES_PADRAO), [setConfiguracoes]);

    const value = useMemo<ConfiguracoesContextValue>(
        () => ({
            configuracoes,
            activeProposal:
                configuracoes.proposals.find(({ id }) => id === configuracoes.activeProposalId) ??
                configuracoes.proposals[0],
            updateConfiguracoes,
            resetConfiguracoes,
        }),
        [configuracoes, updateConfiguracoes, resetConfiguracoes],
    );

    return <ConfiguracoesContext.Provider value={value}>{children}</ConfiguracoesContext.Provider>;
};

import { createContext, useContext } from 'react';
import type { Configuracoes, ModeloProposta } from '../types/configuracoes';

export interface ConfiguracoesContextValue {
    configuracoes: Configuracoes;
    activeProposal: ModeloProposta;
    updateConfiguracoes: (changes: Partial<Configuracoes>) => void;
    resetConfiguracoes: () => void;
}

export const ConfiguracoesContext = createContext<ConfiguracoesContextValue | null>(null);

export const useConfiguracoes = (): ConfiguracoesContextValue => {
    const context = useContext(ConfiguracoesContext);
    if (!context) throw new Error('useConfiguracoes precisa estar dentro de <ConfiguracoesProvider>');
    return context;
};

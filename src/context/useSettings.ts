import { createContext, useContext } from 'react';
import type { AppSettings, ProposalTemplate } from '../types/settings';

export interface SettingsContextValue {
    settings: AppSettings;
    activeProposal: ProposalTemplate;
    updateSettings: (changes: Partial<AppSettings>) => void;
    resetSettings: () => void;
}

export const SettingsContext = createContext<SettingsContextValue | null>(null);

export const useSettings = (): SettingsContextValue => {
    const context = useContext(SettingsContext);
    if (!context) throw new Error('useSettings precisa estar dentro de <SettingsProvider>');
    return context;
};

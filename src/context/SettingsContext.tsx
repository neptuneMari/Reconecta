import { useCallback, useMemo, type ReactNode } from 'react';
import { DEFAULT_SETTINGS } from '../config';
import { useStoredState } from '../hooks/useStoredState';
import type { AppSettings } from '../types/settings';
import { migrateSettings } from '../utils/settings';
import { SettingsContext, type SettingsContextValue } from './useSettings';

const STORAGE_KEY = 'venngo-contatos:configuracoes';

const parseSettings = (saved: string | null): AppSettings =>
    saved ? migrateSettings(JSON.parse(saved) as Partial<AppSettings>) : DEFAULT_SETTINGS;

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
    const [settings, setSettings] = useStoredState(STORAGE_KEY, parseSettings);

    const updateSettings = useCallback(
        (changes: Partial<AppSettings>) => {
            setSettings((current) => ({ ...current, ...changes }));
        },
        [setSettings],
    );

    const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), [setSettings]);

    const value = useMemo<SettingsContextValue>(
        () => ({
            settings,
            activeProposal:
                settings.proposals.find(({ id }) => id === settings.activeProposalId) ??
                settings.proposals[0],
            updateSettings,
            resetSettings,
        }),
        [settings, updateSettings, resetSettings],
    );

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

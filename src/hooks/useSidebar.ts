import { useCallback, useState } from 'react';
import { storageKey } from '../services/storageNames';
import { theme } from '../styles/theme';
import { useMediaQuery } from './useMediaQuery';
import { useStoredState } from './useStoredState';

const lerRecolhida = (saved: string | null): boolean => saved === 'true';

export const useSidebar = () => {
    const isDrawer = useMediaQuery(`(max-width: ${theme.breakpoints.md})`);
    const [collapsed, setCollapsed] = useStoredState(storageKey('menu-recolhido'), lerRecolhida);
    const [isOpen, setIsOpen] = useState(false);

    return {
        isDrawer,
        collapsed: collapsed && !isDrawer,
        isOpen: isDrawer && isOpen,
        toggleCollapsed: useCallback(() => setCollapsed((current) => !current), [setCollapsed]),
        open: useCallback(() => setIsOpen(true), []),
        close: useCallback(() => setIsOpen(false), []),
    };
};

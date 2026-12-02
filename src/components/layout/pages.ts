import { BarChart3, FileSpreadsheet, Settings, Users, type LucideIcon } from 'lucide-react';
import type { AppView } from './Sidebar';

export interface PageInfo {
    title: string;
    description: string;
    icon: LucideIcon;
}

export const PAGES: Record<Exclude<AppView, 'inicio'>, PageInfo> = {
    clientes: {
        title: 'Clientes',
        description: 'Acompanhe cada contato, a resposta recebida e quem já foi para o especialista.',
        icon: Users,
    },
    planilhas: {
        title: 'Planilhas',
        description: 'Importe listas, mantenha o Excel sincronizado e exporte os encaminhados.',
        icon: FileSpreadsheet,
    },
    relatorios: {
        title: 'Relatórios',
        description: 'Veja a evolução dos contatos, os canais usados e quem ainda não respondeu.',
        icon: BarChart3,
    },
    configuracoes: {
        title: 'Configurações',
        description: 'Ajuste mensagens, proposta, avisos e dados da empresa.',
        icon: Settings,
    },
};

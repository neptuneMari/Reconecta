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
        description: 'Contatos, respostas e encaminhamentos.',
        icon: Users,
    },
    planilhas: {
        title: 'Planilhas',
        description: 'Importar, exportar e manter o Excel em dia.',
        icon: FileSpreadsheet,
    },
    relatorios: {
        title: 'Relatórios',
        description: 'Resultados por período, canal e mensagem.',
        icon: BarChart3,
    },
    configuracoes: {
        title: 'Configurações',
        description: 'Empresa, mensagens, modelos e avisos.',
        icon: Settings,
    },
};

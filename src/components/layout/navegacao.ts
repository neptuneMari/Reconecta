import {
    BarChart3,
    CalendarDays,
    FileSpreadsheet,
    House,
    Settings,
    Users,
    type LucideIcon,
} from 'lucide-react';

export const VIEWS = ['inicio', 'clientes', 'agenda', 'planilhas', 'relatorios', 'configuracoes'] as const;
export type AppView = (typeof VIEWS)[number];

export interface PaginaInfo {
    label: string;
    icon: LucideIcon;
    title: string;
    description: string;
}

export const PAGINAS: Record<AppView, PaginaInfo> = {
    inicio: {
        label: 'Início',
        icon: House,
        title: 'Início',
        description: 'O que fazer hoje e como estão os resultados.',
    },
    clientes: {
        label: 'Clientes',
        icon: Users,
        title: 'Clientes',
        description: 'Contatos, respostas e encaminhamentos.',
    },
    agenda: {
        label: 'Agenda',
        icon: CalendarDays,
        title: 'Agenda',
        description: 'Seu planner: o que fazer em cada dia e o que você já fez.',
    },
    planilhas: {
        label: 'Planilhas',
        icon: FileSpreadsheet,
        title: 'Planilhas',
        description: 'Importar, exportar e manter o Excel em dia.',
    },
    relatorios: {
        label: 'Relatórios',
        icon: BarChart3,
        title: 'Relatórios',
        description: 'Resultados por período, canal e mensagem.',
    },
    configuracoes: {
        label: 'Configurações',
        icon: Settings,
        title: 'Configurações',
        description: 'Empresa, mensagens, modelos e avisos.',
    },
};

export const MENU: { label: string; items: AppView[] }[] = [
    { label: 'Dia a dia', items: ['inicio', 'clientes', 'agenda'] },
    { label: 'Dados', items: ['planilhas', 'relatorios'] },
];

export const MENU_RODAPE: AppView[] = ['configuracoes'];

export const isAppView = (value: string): value is AppView => VIEWS.some((view) => view === value);

export const viewDoHash = (hash: string): AppView => {
    const value = hash.replace(/^#\/?/, '');
    return isAppView(value) ? value : 'inicio';
};

export const hashDaView = (view: AppView): string => (view === 'inicio' ? '#/' : `#/${view}`);

import {
    CalendarCheck,
    ListTodo,
    Columns3,
    ChartColumnBig,
    LayoutDashboard,
    Headset,
    Settings,
    Sheet,
    UsersRound,
    BriefcaseBusiness,
    type LucideIcon,
} from 'lucide-react';

export const VIEWS = [
    'inicio',
    'operacao',
    'clientes',
    'pipeline',
    'agenda',
    'tarefas',
    'especialistas',
    'planilhas',
    'relatorios',
    'configuracoes',
] as const;
export type AppView = (typeof VIEWS)[number];

export interface PaginaInfo {
    label: string;
    icon: LucideIcon;
    title: string;
    description: string;
}

export const PAGINAS: Record<AppView, PaginaInfo> = {
    inicio: {
        label: 'Dashboard',
        icon: LayoutDashboard,
        title: 'Dashboard',
        description: 'Acompanhe seus indicadores e resultados.',
    },
    operacao: {
        label: 'Minha operação',
        icon: Headset,
        title: 'Minha operação',
        description: 'Organize seus contatos, prioridades e retornos.',
    },
    clientes: {
        label: 'Clientes e leads',
        icon: UsersRound,
        title: 'Clientes e leads',
        description: 'Contatos, respostas e encaminhamentos.',
    },
    pipeline: {
        label: 'Pipeline',
        icon: Columns3,
        title: 'Pipeline',
        description: 'Acompanhe as etapas do relacionamento com seus clientes.',
    },
    agenda: {
        label: 'Agenda',
        icon: CalendarCheck,
        title: 'Agenda',
        description: 'Acompanhe seus retornos e organize seus contatos',
    },
    tarefas: {
        label: 'Tarefas',
        icon: ListTodo,
        title: 'Central de tarefas',
        description: 'Organize suas pendências e atividades.',
    },
    especialistas: {
        label: 'Especialistas',
        icon: BriefcaseBusiness,
        title: 'Especialistas',
        description: 'Acompanhe clientes interessados e encaminhamentos.',
    },
    planilhas: {
        label: 'Planilhas',
        icon: Sheet,
        title: 'Planilhas',
        description: 'Importar, exportar e manter o Excel em dia.',
    },
    relatorios: {
        label: 'Relatórios',
        icon: ChartColumnBig,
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
    { label: 'Principal', items: ['inicio', 'operacao'] },
    { label: 'Relacionamento', items: ['clientes', 'pipeline', 'agenda', 'tarefas'] },
    { label: 'Comercial', items: ['especialistas'] },
    { label: 'Dados e análises', items: ['planilhas', 'relatorios'] },
];

export const MENU_RODAPE: AppView[] = ['configuracoes'];

export const isAppView = (value: string): value is AppView => VIEWS.some((view) => view === value);

export const viewDoHash = (hash: string): AppView => {
    const value = hash.replace(/^#\/?/, '');
    return isAppView(value) ? value : 'inicio';
};

export const hashDaView = (view: AppView): string => (view === 'inicio' ? '#/' : `#/${view}`);

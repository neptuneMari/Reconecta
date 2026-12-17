import { useState, type ReactNode } from 'react';
import {
    Bell,
    Search,
    Building2,
    CircleUserRound,
    FileText,
    History,
    LockKeyhole,
    Palette,
    LayoutTemplate,
    MessageSquareText,
    ShieldCheck,
    type LucideIcon,
} from 'lucide-react';
import { SeletorModeloRamo } from '../configuracoes/SeletorModeloRamo';
import { FormEmpresa } from '../configuracoes/FormEmpresa';
import { BibliotecaMensagens } from '../configuracoes/BibliotecaMensagens';
import { FormMensagens } from '../configuracoes/FormMensagens';
import { FormAvisos } from '../configuracoes/FormAvisos';
import { FormModelosProposta } from '../configuracoes/FormModelosProposta';
import { FormAparencia } from '../configuracoes/FormAparencia';
import { FormMeusDados } from '../configuracoes/FormMeusDados';
import { FormSeguranca } from '../configuracoes/FormSeguranca';
import { Card } from '../ui/Card';
import {
    Layout,
    TabList,
    TabButton,
    PanelTitle,
    SettingsSearch,
    GroupTitle,
    PanelDescription,
} from './ConfiguracoesPage.styles';

export type AbaConfiguracoes =
    | 'meus-dados'
    | 'empresa'
    | 'aparencia'
    | 'ramo'
    | 'biblioteca'
    | 'mensagens'
    | 'propostas'
    | 'notificacoes'
    | 'seguranca'
    | 'atividades'
    | 'privacidade';
type Tab = AbaConfiguracoes;

const TABS: { id: Tab; label: string; icon: LucideIcon; description: string }[] = [
    { id: 'meus-dados', label: 'Meu perfil', icon: CircleUserRound, description: 'Seu nome, foto e contato' },
    { id: 'empresa', label: 'Empresa', icon: Building2, description: 'Nome, assinatura, site e e-mail' },
    { id: 'aparencia', label: 'Aparência', icon: Palette, description: 'Tema claro ou escuro' },
    {
        id: 'ramo',
        label: 'Modelos por ramo',
        icon: LayoutTemplate,
        description: 'Textos prontos por tipo de negócio',
    },
    {
        id: 'biblioteca',
        label: 'Biblioteca de mensagens',
        icon: MessageSquareText,
        description: 'Modelos Venngo, favoritos e prévia',
    },
    {
        id: 'mensagens',
        label: 'Mensagens automáticas',
        icon: MessageSquareText,
        description: 'Primeiro contato e mensagens de retorno',
    },
    {
        id: 'propostas',
        label: 'Modelos de proposta',
        icon: FileText,
        description: 'Textos enviados por e-mail',
    },
    {
        id: 'notificacoes',
        label: 'Automações e avisos',
        icon: Bell,
        description: 'Regras de acompanhamento e lembretes',
    },
    {
        id: 'seguranca',
        label: 'Segurança',
        icon: LockKeyhole,
        description: 'Senha para abrir o Reconecta',
    },
    {
        id: 'atividades',
        label: 'Histórico de atividades',
        icon: History,
        description: 'Tudo o que foi feito, com data',
    },
    {
        id: 'privacidade',
        label: 'Dados e backups',
        icon: ShieldCheck,
        description: 'LGPD, cópia de segurança e limpeza',
    },
];

const FORMS: Record<Exclude<Tab, 'privacidade' | 'atividades'>, ReactNode> = {
    'meus-dados': <FormMeusDados />,
    empresa: <FormEmpresa />,
    aparencia: <FormAparencia />,
    seguranca: <FormSeguranca />,
    ramo: <SeletorModeloRamo />,
    biblioteca: <BibliotecaMensagens />,
    mensagens: <FormMensagens />,
    propostas: <FormModelosProposta />,
    notificacoes: <FormAvisos />,
};

interface ConfiguracoesPageProps {
    privacyPanel: ReactNode;
    activityPanel: ReactNode;
    initialTab?: Tab;
}

export const ConfiguracoesPage = ({
    privacyPanel,
    activityPanel,
    initialTab = 'meus-dados',
}: ConfiguracoesPageProps) => {
    const [tab, setTab] = useState<Tab>(initialTab);
    const [query, setQuery] = useState('');
    const groups = [
        { label: 'Conta e preferências', ids: ['meus-dados', 'empresa', 'aparencia'] },
        { label: 'Atendimento', ids: ['biblioteca', 'mensagens', 'propostas', 'ramo', 'notificacoes'] },
        { label: 'Segurança e dados', ids: ['seguranca', 'privacidade', 'atividades'] },
    ];
    const normalize = (value: string) =>
        value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    const hasResults = TABS.some((t) =>
        normalize(t.label + ' ' + t.description).includes(normalize(query.trim())),
    );
    const current = TABS.find(({ id }) => id === tab)!;

    return (
        <Layout>
            <TabList aria-label="Seções de configurações">
                <SettingsSearch>
                    <Search size={16} aria-hidden="true" />
                    <input
                        type="search"
                        aria-label="Buscar configurações"
                        placeholder="Buscar configurações"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </SettingsSearch>
                {!hasResults && <p role="status">Nenhuma configuração encontrada.</p>}
                {groups.map((group) => {
                    const items = group.ids.flatMap((id) =>
                        TABS.filter(
                            (t) =>
                                t.id === id &&
                                normalize(t.label + ' ' + t.description).includes(normalize(query.trim())),
                        ),
                    );
                    return items.length ? (
                        <section key={group.label}>
                            <GroupTitle>{group.label}</GroupTitle>
                            {items.map(({ id, label, icon: Icon, description }) => (
                                <TabButton
                                    key={id}
                                    type="button"
                                    id={`tab-${id}`}
                                    aria-pressed={tab === id}
                                    aria-controls={`panel-${id}`}
                                    $active={tab === id}
                                    onClick={() => setTab(id)}
                                >
                                    <Icon size={20} aria-hidden="true" />
                                    <span>
                                        <strong>{label}</strong>
                                        <small>{description}</small>
                                    </span>
                                </TabButton>
                            ))}
                        </section>
                    ) : null;
                })}
            </TabList>

            {tab === 'privacidade' ? (
                <div role="region" id="panel-privacidade" aria-label="Dados e backups">
                    {privacyPanel}
                </div>
            ) : (
                <Card role="region" id={`panel-${tab}`} aria-label={current.label}>
                    <PanelTitle>{current.label}</PanelTitle>
                    <PanelDescription>{current.description}</PanelDescription>
                    {tab === 'atividades' ? activityPanel : FORMS[tab]}
                </Card>
            )}
        </Layout>
    );
};

import { useState, type ReactNode } from 'react';
import {
    Bell,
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
import { FormMensagens } from '../configuracoes/FormMensagens';
import { FormAvisos } from '../configuracoes/FormAvisos';
import { FormModelosProposta } from '../configuracoes/FormModelosProposta';
import { FormAparencia } from '../configuracoes/FormAparencia';
import { FormMeusDados } from '../configuracoes/FormMeusDados';
import { FormSeguranca } from '../configuracoes/FormSeguranca';
import { Card } from '../ui/Card';
import { Layout, TabList, TabButton, PanelTitle } from './ConfiguracoesPage.styles';

export type AbaConfiguracoes =
    | 'meus-dados'
    | 'empresa'
    | 'aparencia'
    | 'ramo'
    | 'mensagens'
    | 'propostas'
    | 'notificacoes'
    | 'seguranca'
    | 'atividades'
    | 'privacidade';
type Tab = AbaConfiguracoes;

const TABS: { id: Tab; label: string; icon: LucideIcon; description: string }[] = [
    { id: 'meus-dados', label: 'Meus dados', icon: CircleUserRound, description: 'Seu nome, foto e contato' },
    { id: 'empresa', label: 'Empresa', icon: Building2, description: 'Nome, assinatura, site e e-mail' },
    { id: 'aparencia', label: 'Aparência', icon: Palette, description: 'Tema claro ou escuro' },
    {
        id: 'ramo',
        label: 'Modelos por ramo',
        icon: LayoutTemplate,
        description: 'Textos prontos por tipo de negócio',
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
        label: 'Notificações',
        icon: Bell,
        description: 'Avisos do sino no topo da página',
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
        label: 'Privacidade e cópias',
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
    const current = TABS.find(({ id }) => id === tab)!;

    return (
        <Layout>
            <TabList role="tablist" aria-label="Seções de configurações" aria-orientation="vertical">
                {TABS.map(({ id, label, icon: Icon, description }) => (
                    <TabButton
                        key={id}
                        role="tab"
                        id={`tab-${id}`}
                        aria-selected={tab === id}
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
            </TabList>

            {tab === 'privacidade' ? (
                <div role="tabpanel" id="panel-privacidade" aria-labelledby="tab-privacidade">
                    {privacyPanel}
                </div>
            ) : (
                <Card role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
                    <PanelTitle>{current.label}</PanelTitle>
                    {tab === 'atividades' ? activityPanel : FORMS[tab]}
                </Card>
            )}
        </Layout>
    );
};

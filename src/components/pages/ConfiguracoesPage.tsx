import { useState, type ReactNode } from 'react';
import {
    Bell,
    Building2,
    FileText,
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
import { Card } from '../ui/Card';
import { Layout, TabList, TabButton, PanelTitle } from './ConfiguracoesPage.styles';

type Tab = 'empresa' | 'ramo' | 'mensagens' | 'propostas' | 'notificacoes' | 'privacidade';

const TABS: { id: Tab; label: string; icon: LucideIcon; description: string }[] = [
    { id: 'empresa', label: 'Empresa', icon: Building2, description: 'Nome, assinatura, site e e-mail' },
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
        id: 'privacidade',
        label: 'Privacidade',
        icon: ShieldCheck,
        description: 'Dados guardados neste navegador',
    },
];

const FORMS: Record<Exclude<Tab, 'privacidade'>, ReactNode> = {
    empresa: <FormEmpresa />,
    ramo: <SeletorModeloRamo />,
    mensagens: <FormMensagens />,
    propostas: <FormModelosProposta />,
    notificacoes: <FormAvisos />,
};

interface ConfiguracoesPageProps {
    privacyPanel: ReactNode;
}

export const ConfiguracoesPage = ({ privacyPanel }: ConfiguracoesPageProps) => {
    const [tab, setTab] = useState<Tab>('empresa');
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
                    {FORMS[tab]}
                </Card>
            )}
        </Layout>
    );
};

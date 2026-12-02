import { useState, type ReactNode } from 'react';
import { Bell, Building2, FileText, MessageSquareText, ShieldCheck, type LucideIcon } from 'lucide-react';
import { CompanySettingsForm } from '../settings/CompanySettingsForm';
import { MessageSettingsForm } from '../settings/MessageSettingsForm';
import { NotificationSettingsForm } from '../settings/NotificationSettingsForm';
import { ProposalSettingsForm } from '../settings/ProposalSettingsForm';
import { Card } from '../ui/Card';
import { Layout, TabList, TabButton, PanelTitle } from './SettingsPage.styles';

type Tab = 'empresa' | 'mensagens' | 'propostas' | 'notificacoes' | 'privacidade';

const TABS: { id: Tab; label: string; icon: LucideIcon; description: string }[] = [
    { id: 'empresa', label: 'Empresa', icon: Building2, description: 'Nome, assinatura, site e e-mail' },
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
    empresa: <CompanySettingsForm />,
    mensagens: <MessageSettingsForm />,
    propostas: <ProposalSettingsForm />,
    notificacoes: <NotificationSettingsForm />,
};

interface SettingsPageProps {
    privacyPanel: ReactNode;
}

export const SettingsPage = ({ privacyPanel }: SettingsPageProps) => {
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

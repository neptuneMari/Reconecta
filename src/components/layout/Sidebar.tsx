import { BarChart3, FileSpreadsheet, House, Pencil, Settings, Users, type LucideIcon } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { isEmpresaPadrao } from '../../utils/configuracoes';
import {
    Aside,
    Brand,
    Mark,
    Section,
    NavList,
    NavButton,
    Count,
    Footer,
    Meter,
    Tagline,
} from './Sidebar.styles';

export type AppView = 'inicio' | 'clientes' | 'planilhas' | 'relatorios' | 'configuracoes';

interface NavItem {
    id: AppView;
    label: string;
    icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
    { id: 'inicio', label: 'Início', icon: House },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'planilhas', label: 'Planilhas', icon: FileSpreadsheet },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
];

interface SidebarProps {
    view: AppView;
    counts?: Partial<Record<AppView, number>>;
    sentToday?: number;
    onNavigate: (view: AppView) => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export const Sidebar = ({ view, counts = {}, sentToday = 0, onNavigate }: SidebarProps) => {
    const { company, notifications } = useConfiguracoes().configuracoes;
    const { name } = company;
    const { dailyLimit } = notifications;
    const usage = dailyLimit > 0 ? Math.min(100, Math.round((sentToday / dailyLimit) * 100)) : 0;

    return (
        <Aside>
            <Brand>
                <Mark aria-hidden="true">R</Mark>
                Reconecta
            </Brand>
            <Tagline
                type="button"
                data-padrao={isEmpresaPadrao(company)}
                title="Trocar o nome da empresa"
                aria-label={`Empresa: ${name}. Trocar o nome da empresa`}
                onClick={() => onNavigate('configuracoes')}
            >
                <span>{name}</span>
                <Pencil size={13} aria-hidden="true" />
            </Tagline>

            <Section>Menu</Section>
            <nav aria-label="Menu principal">
                <NavList>
                    {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                        <li key={id}>
                            <NavButton
                                $active={view === id}
                                aria-current={view === id ? 'page' : undefined}
                                aria-label={label}
                                onClick={() => onNavigate(id)}
                            >
                                <Icon size={22} aria-hidden="true" />
                                <span>{label}</span>
                                {Boolean(counts[id]) && (
                                    <Count $active={view === id} aria-label={`${counts[id]} pendentes`}>
                                        {counts[id]}
                                    </Count>
                                )}
                            </NavButton>
                        </li>
                    ))}
                </NavList>
            </nav>

            <Footer>
                {dailyLimit > 0 && (
                    <Meter $warning={usage >= 80}>
                        <div>
                            <span>Mensagens hoje</span>
                            <strong>
                                {sentToday} / {dailyLimit}
                            </strong>
                        </div>
                        <progress
                            max={dailyLimit}
                            value={Math.min(sentToday, dailyLimit)}
                            aria-label="Mensagens de WhatsApp enviadas hoje"
                        >
                            {usage}%
                        </progress>
                    </Meter>
                )}
                <small>Reconecta © {CURRENT_YEAR}</small>
            </Footer>
        </Aside>
    );
};

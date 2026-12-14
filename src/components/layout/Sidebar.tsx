import { useEffect, useRef } from 'react';
import { PanelLeftClose, PanelLeftOpen, Pencil, X } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { isEmpresaPadrao } from '../../utils/configuracoes';
import { MENU, MENU_RODAPE, PAGINAS, type AppView } from './navegacao';
import {
    Aside,
    Backdrop,
    Brand,
    CloseButton,
    Collapse,
    Content,
    Count,
    Footer,
    Group,
    Head,
    Mark,
    Meter,
    NavButton,
    NavList,
    Tagline,
} from './Sidebar.styles';

export type { AppView } from './navegacao';

interface SidebarProps {
    view: AppView;
    counts?: Partial<Record<AppView, number>>;
    sentToday?: number;
    collapsed: boolean;
    onToggleCollapsed: () => void;
    isDrawer: boolean;
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (view: AppView) => void;
}

export const Sidebar = ({
    view,
    counts = {},
    sentToday = 0,
    collapsed,
    onToggleCollapsed,
    isDrawer,
    isOpen,
    onClose,
    onNavigate,
}: SidebarProps) => {
    const { company, notifications } = useConfiguracoes().configuracoes;
    const { dailyLimit } = notifications;
    const usage = dailyLimit > 0 ? Math.min(100, Math.round((sentToday / dailyLimit) * 100)) : 0;
    const iconOnly = collapsed && !isDrawer;
    const asideRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!isDrawer || !isOpen) return;
        asideRef.current?.querySelector<HTMLElement>('[aria-current="page"], button')?.focus();
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isDrawer, isOpen, onClose]);

    const renderItem = (id: AppView) => {
        const { label, icon: Icon } = PAGINAS[id];
        const count = counts[id];
        return (
            <li key={id}>
                <NavButton
                    type="button"
                    $active={view === id}
                    $iconOnly={iconOnly}
                    aria-current={view === id ? 'page' : undefined}
                    aria-label={count ? `${label}, ${count} pendentes` : label}
                    data-tooltip={iconOnly ? label : undefined}
                    onClick={() => onNavigate(id)}
                >
                    <Icon size={20} aria-hidden="true" />
                    <span>{label}</span>
                    {Boolean(count) && (
                        <Count $active={view === id} $iconOnly={iconOnly} aria-hidden="true">
                            {count}
                        </Count>
                    )}
                </NavButton>
            </li>
        );
    };

    if (isDrawer && !isOpen) return null;

    return (
        <>
            {isDrawer && <Backdrop onClick={onClose} aria-hidden="true" />}
            <Aside
                ref={asideRef}
                $iconOnly={iconOnly}
                $drawer={isDrawer}
                aria-label="Menu"
                {...(isDrawer && { role: 'dialog', 'aria-modal': true })}
            >
                <Head $iconOnly={iconOnly}>
                    <Brand>
                        <Mark aria-hidden="true">R</Mark>
                        {!iconOnly && 'Reconecta'}
                    </Brand>
                    {isDrawer && (
                        <CloseButton type="button" onClick={onClose} aria-label="Fechar menu">
                            <X size={20} aria-hidden="true" />
                        </CloseButton>
                    )}
                    {!iconOnly && (
                        <Tagline
                            type="button"
                            data-padrao={isEmpresaPadrao(company)}
                            title="Trocar o nome da empresa"
                            aria-label={`Empresa: ${company.name}. Trocar o nome da empresa`}
                            onClick={() => onNavigate('configuracoes')}
                        >
                            <span>{company.name}</span>
                            <Pencil size={13} aria-hidden="true" />
                        </Tagline>
                    )}
                </Head>

                <Content $iconOnly={iconOnly}>
                    <nav aria-label="Menu principal">
                        {MENU.map(({ label, items }) => (
                            <Group key={label} $iconOnly={iconOnly}>
                                <h2>{label}</h2>
                                <NavList>{items.map(renderItem)}</NavList>
                            </Group>
                        ))}
                    </nav>
                </Content>

                <Footer $iconOnly={iconOnly}>
                    {dailyLimit > 0 &&
                        (iconOnly ? (
                            <Meter
                                $warning={usage >= 80}
                                $iconOnly
                                data-tooltip={`Mensagens hoje: ${sentToday} de ${dailyLimit}`}
                                tabIndex={0}
                            >
                                <strong>{sentToday}</strong>
                                <progress
                                    max={dailyLimit}
                                    value={Math.min(sentToday, dailyLimit)}
                                    aria-label="Mensagens de WhatsApp enviadas hoje"
                                />
                            </Meter>
                        ) : (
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
                        ))}
                    <NavList>{MENU_RODAPE.map(renderItem)}</NavList>
                    {!isDrawer && (
                        <Collapse
                            type="button"
                            $iconOnly={iconOnly}
                            onClick={onToggleCollapsed}
                            aria-label={collapsed ? 'Abrir o menu' : 'Recolher o menu'}
                            aria-expanded={!collapsed}
                            data-tooltip={iconOnly ? 'Abrir o menu' : undefined}
                        >
                            {collapsed ? (
                                <PanelLeftOpen size={18} aria-hidden="true" />
                            ) : (
                                <PanelLeftClose size={18} aria-hidden="true" />
                            )}
                            {!iconOnly && <span>Recolher menu</span>}
                        </Collapse>
                    )}
                </Footer>
            </Aside>
        </>
    );
};

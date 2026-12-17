import { useEffect, useRef } from 'react';
import { Tooltip } from '../ui/Tooltip';
import { HeartHandshake, PanelLeftClose, PanelLeftOpen, Pencil, X } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { isEmpresaPadrao } from '../../utils/configuracoes';
import { MENU, MENU_RODAPE, PAGINAS, type AppView } from './navegacao';
import {
    Aside,
    Backdrop,
    Brand,
    BrandText,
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
        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        asideRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
            }
            if (event.key !== 'Tab') return;
            const items = Array.from(
                asideRef.current?.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), a[href], [tabindex="0"]',
                ) ?? [],
            );
            const first = items[0];
            const last = items[items.length - 1];
            if (!first || !last) return;
            if (
                event.shiftKey &&
                (document.activeElement === first || !asideRef.current?.contains(document.activeElement))
            ) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                (document.activeElement === last || !asideRef.current?.contains(document.activeElement))
            ) {
                event.preventDefault();
                first.focus();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            document.body.style.overflow = previousOverflow;
            const target =
                previous && previous !== document.body
                    ? previous
                    : document.querySelector<HTMLElement>('button[aria-label="Abrir o menu"]');
            target?.focus();
        };
    }, [isDrawer, isOpen, onClose]);

    const renderItem = (id: AppView) => {
        const { label, icon: Icon } = PAGINAS[id];
        const count = counts[id];
        const button = (
            <NavButton
                type="button"
                $active={view === id}
                $iconOnly={iconOnly}
                aria-current={view === id ? 'page' : undefined}
                aria-label={count ? `${label}, ${count} pendentes` : label}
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
        );
        return (
            <li key={id}>
                {iconOnly ? (
                    <Tooltip label={label} side="right">
                        {button}
                    </Tooltip>
                ) : (
                    button
                )}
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
                <Head $iconOnly={iconOnly} $drawer={isDrawer}>
                    <Brand>
                        <Mark aria-hidden="true">
                            <HeartHandshake size={22} strokeWidth={2.2} />
                        </Mark>
                        {!iconOnly && (
                            <BrandText>
                                <strong>Reconecta</strong>
                                <small>Cuidando de quem importa</small>
                            </BrandText>
                        )}
                    </Brand>
                    {isDrawer && (
                        <Tooltip label="Fechar menu">
                            <CloseButton type="button" onClick={onClose} aria-label="Fechar menu">
                                <X size={20} aria-hidden="true" />
                            </CloseButton>
                        </Tooltip>
                    )}
                    {!iconOnly && (
                        <Tooltip label="Trocar o nome da empresa" side="right">
                            <Tagline
                                type="button"
                                data-padrao={isEmpresaPadrao(company)}
                                aria-label={`Empresa: ${company.name}. Trocar o nome da empresa`}
                                onClick={() => onNavigate('configuracoes')}
                            >
                                <span>{company.name}</span>
                                <Pencil size={13} aria-hidden="true" />
                            </Tagline>
                        </Tooltip>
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
                        <Tooltip label={collapsed ? 'Abrir o menu' : 'Recolher o menu'} side="right">
                            <Collapse
                                type="button"
                                $iconOnly={iconOnly}
                                onClick={onToggleCollapsed}
                                aria-label={collapsed ? 'Abrir o menu' : 'Recolher o menu'}
                                aria-expanded={!collapsed}
                            >
                                {collapsed ? (
                                    <PanelLeftOpen size={18} aria-hidden="true" />
                                ) : (
                                    <PanelLeftClose size={18} aria-hidden="true" />
                                )}
                                {!iconOnly && <span>Recolher menu</span>}
                            </Collapse>
                        </Tooltip>
                    )}
                </Footer>
            </Aside>
        </>
    );
};

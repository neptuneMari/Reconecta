import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import { pluralize } from '../../utils/format';
import type { AppNotification, NotificationTarget } from '../../utils/notifications';
import { Wrapper, BellButton, Count, Panel, Item, Empty } from './NotificationsMenu.styles';

interface NotificationsMenuProps {
    notifications: AppNotification[];
    onOpenTarget: (target: NotificationTarget) => void;
}

export const NotificationsMenu = ({ notifications, onOpenTarget }: NotificationsMenuProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleClick = (event: MouseEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && setIsOpen(false);

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    const count = notifications.length;

    return (
        <Wrapper ref={wrapperRef}>
            <BellButton
                aria-label={count ? `Notificações: ${pluralize(count, 'nova')}` : 'Notificações'}
                aria-expanded={isOpen}
                aria-controls="notifications-panel"
                onClick={() => setIsOpen((open) => !open)}
            >
                <Bell size={20} aria-hidden="true" />
                {count > 0 && <Count aria-hidden="true">{count}</Count>}
            </BellButton>

            {isOpen && (
                <Panel id="notifications-panel">
                    <h2>Notificações</h2>
                    {count === 0 ? (
                        <Empty>Tudo em dia por aqui.</Empty>
                    ) : (
                        notifications.map(({ id, title, description, target }) => (
                            <Item
                                key={id}
                                onClick={() => {
                                    onOpenTarget(target);
                                    setIsOpen(false);
                                }}
                            >
                                <div>
                                    <strong>{title}</strong>
                                    <span>{description}</span>
                                </div>
                                <ChevronRight size={18} aria-hidden="true" />
                            </Item>
                        ))
                    )}
                </Panel>
            )}
        </Wrapper>
    );
};

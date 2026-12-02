import { useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useSettings } from '../../context/useSettings';
import { useKeyDown } from '../../hooks/useKeyDown';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { theme } from '../../styles/theme';
import type { AppNotification, NotificationTarget } from '../../utils/notifications';
import { getInitials } from '../../utils/format';
import { NotificationsMenu } from './NotificationsMenu';
import { Bar, SearchBox, SearchInput, Kbd, ClearButton, Right, Today, User } from './Topbar.styles';

const TODAY = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

interface TopbarProps {
    query: string;
    onQueryChange: (query: string) => void;
    notifications: AppNotification[];
    onOpenTarget: (target: NotificationTarget) => void;
}

export const Topbar = ({ query, onQueryChange, notifications, onOpenTarget }: TopbarProps) => {
    const isPhone = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
    const inputRef = useRef<HTMLInputElement>(null);
    const { company } = useSettings().settings;
    const userName = company.senderName.trim() || `Equipe ${company.name}`;

    useKeyDown((event) => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
        event.preventDefault();
        inputRef.current?.focus();
    });

    return (
        <Bar>
            <SearchBox role="search">
                <Search size={20} aria-hidden="true" />
                <SearchInput
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={({ target }) => onQueryChange(target.value)}
                    placeholder={isPhone ? 'Buscar' : 'Buscar clientes, e-mails ou telefones…'}
                    aria-label="Buscar clientes"
                />
                {query ? (
                    <ClearButton onClick={() => onQueryChange('')} aria-label="Limpar busca">
                        <X size={18} aria-hidden="true" />
                    </ClearButton>
                ) : (
                    <Kbd>Ctrl + K</Kbd>
                )}
            </SearchBox>

            <Right>
                <Today>{TODAY}</Today>
                <NotificationsMenu notifications={notifications} onOpenTarget={onOpenTarget} />
                <User>
                    <span aria-hidden="true">{getInitials(userName)}</span>
                    <div>
                        {userName}
                        <small>Recontato</small>
                    </div>
                </User>
            </Right>
        </Bar>
    );
};

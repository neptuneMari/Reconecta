import { useRef } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useKeyDown } from '../../hooks/useKeyDown';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { theme } from '../../styles/theme';
import type { Cliente } from '../../types/cliente';
import type { Aviso, DestinoAviso } from '../../utils/avisos';
import { getInitials } from '../../utils/format';
import { MenuAvisos } from './MenuAvisos';
import {
    Bar,
    SearchBox,
    SearchInput,
    Kbd,
    ClearButton,
    MenuButton,
    Right,
    Today,
    User,
} from './Topbar.styles';

const TODAY = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

interface TopbarProps {
    query: string;
    onQueryChange: (query: string) => void;
    notifications: Aviso[];
    onOpenTarget: (target: DestinoAviso) => void;
    onContactRetorno: (cliente: Cliente) => void;
    onPostponeRetorno: (cliente: Cliente) => void;
    onOpenMenu?: () => void;
}

export const Topbar = ({
    query,
    onQueryChange,
    notifications,
    onOpenTarget,
    onContactRetorno,
    onPostponeRetorno,
    onOpenMenu,
}: TopbarProps) => {
    const isPhone = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
    const inputRef = useRef<HTMLInputElement>(null);
    const { company } = useConfiguracoes().configuracoes;
    const userName = company.senderName.trim() || `Equipe ${company.name}`;

    useKeyDown((event) => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
        event.preventDefault();
        inputRef.current?.focus();
    });

    return (
        <Bar>
            {onOpenMenu && (
                <MenuButton type="button" onClick={onOpenMenu} aria-label="Abrir o menu">
                    <Menu size={22} aria-hidden="true" />
                </MenuButton>
            )}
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
                <MenuAvisos
                    notifications={notifications}
                    onOpenTarget={onOpenTarget}
                    onContact={onContactRetorno}
                    onPostpone={onPostponeRetorno}
                />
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

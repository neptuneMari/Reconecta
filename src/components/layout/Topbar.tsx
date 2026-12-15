import { useRef } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useKeyDown } from '../../hooks/useKeyDown';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useTema } from '../../styles/aparencia';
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
    BotaoTema,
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
    onOpenPerfil: () => void;
}

export const Topbar = ({
    query,
    onQueryChange,
    notifications,
    onOpenTarget,
    onContactRetorno,
    onPostponeRetorno,
    onOpenMenu,
    onOpenPerfil,
}: TopbarProps) => {
    const isPhone = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
    const inputRef = useRef<HTMLInputElement>(null);
    const { company, perfil } = useConfiguracoes().configuracoes;
    const userName = company.senderName.trim() || `Equipe ${company.name}`;
    const [tema, alternarTema] = useTema();
    const escuro = tema === 'escuro';

    useKeyDown((event) => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
        event.preventDefault();
        inputRef.current?.focus();
    });

    return (
        <Bar data-sem-impressao>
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
                <BotaoTema
                    type="button"
                    onClick={alternarTema}
                    aria-pressed={escuro}
                    aria-label="Modo escuro"
                    title={escuro ? 'Voltar ao modo claro' : 'Usar o modo escuro'}
                >
                    {escuro ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
                </BotaoTema>
                <MenuAvisos
                    notifications={notifications}
                    onOpenTarget={onOpenTarget}
                    onContact={onContactRetorno}
                    onPostpone={onPostponeRetorno}
                />
                <User type="button" onClick={onOpenPerfil} aria-label={`Meus dados: ${userName}`}>
                    <span aria-hidden="true">
                        {perfil.foto ? <img src={perfil.foto} alt="" /> : getInitials(userName)}
                    </span>
                    <div>
                        {userName}
                        <small>{perfil.cargo || company.name}</small>
                    </div>
                </User>
            </Right>
        </Bar>
    );
};

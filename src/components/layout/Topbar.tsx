import { useRef } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useTema } from '../../styles/aparencia';
import { theme } from '../../styles/theme';
import type { Cliente } from '../../types/cliente';
import type { Aviso, DestinoAviso } from '../../utils/avisos';
import { getInitials } from '../../utils/format';
import { Tooltip } from '../ui/Tooltip';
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

interface TopbarProps {
    now: Date;
    onOpenCommand: () => void;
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
    now,
    onOpenCommand,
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

    return (
        <Bar data-sem-impressao>
            {onOpenMenu && (
                <Tooltip label="Abrir menu">
                    <MenuButton type="button" onClick={onOpenMenu} aria-label="Abrir o menu">
                        <Menu size={22} aria-hidden="true" />
                    </MenuButton>
                </Tooltip>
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
                    <Tooltip label="Limpar busca">
                        <ClearButton onClick={() => onQueryChange('')} aria-label="Limpar busca">
                            <X size={18} aria-hidden="true" />
                        </ClearButton>
                    </Tooltip>
                ) : (
                    <Tooltip label="Abrir busca rápida">
                        <Kbd
                            as="button"
                            type="button"
                            onClick={onOpenCommand}
                            aria-label="Abrir busca rápida"
                        >
                            Ctrl + K
                        </Kbd>
                    </Tooltip>
                )}
            </SearchBox>

            <Right>
                <Today>
                    {now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </Today>
                <Tooltip label={escuro ? 'Voltar ao modo claro' : 'Usar o modo escuro'}>
                    <BotaoTema
                        type="button"
                        onClick={alternarTema}
                        aria-pressed={escuro}
                        aria-label="Modo escuro"
                    >
                        {escuro ? (
                            <Sun size={20} aria-hidden="true" />
                        ) : (
                            <Moon size={20} aria-hidden="true" />
                        )}
                    </BotaoTema>
                </Tooltip>
                <MenuAvisos
                    notifications={notifications}
                    onOpenTarget={onOpenTarget}
                    onContact={onContactRetorno}
                    onPostpone={onPostponeRetorno}
                />
                <Tooltip label="Meu perfil">
                    <User type="button" onClick={onOpenPerfil} aria-label={`Meus dados: ${userName}`}>
                        <span aria-hidden="true">
                            {perfil.foto ? <img src={perfil.foto} alt="" /> : getInitials(userName)}
                        </span>
                        <div>
                            {userName}
                            <small>{perfil.cargo || company.name}</small>
                        </div>
                    </User>
                </Tooltip>
            </Right>
        </Bar>
    );
};

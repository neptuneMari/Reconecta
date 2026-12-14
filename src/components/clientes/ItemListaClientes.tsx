import { CalendarClock, Mail, MessageCircle, PhoneOff, Send } from 'lucide-react';
import type { CanalContato, Cliente } from '../../types/cliente';
import { descreverDistancia, getDiaRetorno, isAtrasado } from '../../utils/agenda';
import { formatShortDateTime } from '../../utils/format';
import { formatOptionalPhone } from '../../utils/telefone';
import { Avatar } from '../ui/Avatar';
import { SeloResposta, StatusBadge } from '../ui/Badge';
import {
    Item,
    Row,
    Person,
    Info,
    Channel,
    Cell,
    Mobile,
    Time,
    SelectBox,
    BotaoContato,
    SeloRetorno,
    Acoes,
} from './ItemListaClientes.styles';
import { MenuLinha } from './MenuLinha';

const CHANNEL_ICONS: Record<CanalContato, typeof Mail> = {
    WhatsApp: MessageCircle,
    'E-mail': Mail,
    Nenhum: PhoneOff,
};

interface ItemListaClientesProps {
    cliente: Cliente;
    isSelected?: boolean;
    isChecked?: boolean;
    onSelect?: (id: string) => void;
    onToggle?: (id: string) => void;
    onContact?: (cliente: Cliente) => void;
}

export const ItemListaClientes = ({
    cliente,
    isSelected = false,
    isChecked = false,
    onSelect,
    onToggle,
    onContact,
}: ItemListaClientesProps) => {
    const { id, name, phone, email, status, response, channel, updatedAt } = cliente;
    const ChannelIcon = CHANNEL_ICONS[channel];
    const diaRetorno = getDiaRetorno(cliente);
    const responseBadge = response && (
        <SeloResposta $response={response} title={response}>
            {response}
        </SeloResposta>
    );

    return (
        <Item>
            <SelectBox>
                <input
                    type="checkbox"
                    aria-label={`Selecionar ${name}`}
                    checked={isChecked}
                    disabled={!onToggle}
                    onChange={() => onToggle?.(id)}
                />
            </SelectBox>
            <Row
                $selected={isSelected}
                onClick={() => onSelect?.(id)}
                disabled={!onSelect}
                aria-current={isSelected ? 'true' : undefined}
            >
                <Person>
                    <Avatar name={name} />
                    <Info>
                        <strong>{name}</strong>
                        <small>{formatOptionalPhone(phone, email ?? '')}</small>
                        {diaRetorno && (
                            <SeloRetorno $late={isAtrasado(cliente)} title={cliente.followUpNote}>
                                <CalendarClock size={12} aria-hidden="true" />
                                Retorno {diaRetorno.slice(8, 10)}/{diaRetorno.slice(5, 7)} ·{' '}
                                {descreverDistancia(diaRetorno)}
                            </SeloRetorno>
                        )}
                    </Info>
                </Person>
                <Channel>
                    <ChannelIcon size={16} aria-hidden="true" />
                    {channel === 'Nenhum' ? 'Sem canal' : channel}
                </Channel>
                <Cell>
                    <StatusBadge $status={status}>{status}</StatusBadge>
                </Cell>
                <Cell>{responseBadge ?? <span title="Sem resposta">—</span>}</Cell>
                <Time dateTime={updatedAt}>{formatShortDateTime(updatedAt)}</Time>
                <Mobile>
                    <StatusBadge $status={status}>{status}</StatusBadge>
                    {response !== 'Aguardando resposta' && responseBadge}
                    <Time dateTime={updatedAt}>{formatShortDateTime(updatedAt)}</Time>
                </Mobile>
            </Row>
            <Acoes>
                <BotaoContato
                    type="button"
                    title={status === 'Não deseja contato' ? 'Contato bloqueado' : `Contatar ${name}`}
                    aria-label={
                        status === 'Não deseja contato' ? `${name}: contato bloqueado` : `Contatar ${name}`
                    }
                    disabled={!onContact || status === 'Não deseja contato'}
                    onClick={() => onContact?.(cliente)}
                >
                    {status === 'Não deseja contato' ? (
                        <PhoneOff size={16} aria-hidden="true" />
                    ) : (
                        <Send size={16} aria-hidden="true" />
                    )}
                </BotaoContato>
                <MenuLinha cliente={cliente} onOpenFicha={onSelect} />
            </Acoes>
        </Item>
    );
};

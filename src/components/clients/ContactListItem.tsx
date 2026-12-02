import { Mail, MessageCircle, PhoneOff, Send } from 'lucide-react';
import type { ContactChannel, ContactRecord } from '../../types/contact';
import { formatShortDateTime } from '../../utils/format';
import { formatOptionalPhone } from '../../utils/phone';
import { Avatar } from '../ui/Avatar';
import { ResponseBadge, StatusBadge } from '../ui/Badge';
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
    ContactButton,
} from './ContactListItem.styles';

const CHANNEL_ICONS: Record<ContactChannel, typeof Mail> = {
    WhatsApp: MessageCircle,
    'E-mail': Mail,
    Nenhum: PhoneOff,
};

interface ContactListItemProps {
    record: ContactRecord;
    isSelected?: boolean;
    isChecked?: boolean;
    onSelect?: (id: string) => void;
    onToggle?: (id: string) => void;
    onContact?: (record: ContactRecord) => void;
}

export const ContactListItem = ({
    record,
    isSelected = false,
    isChecked = false,
    onSelect,
    onToggle,
    onContact,
}: ContactListItemProps) => {
    const { id, name, phone, email, status, response, channel, updatedAt } = record;
    const ChannelIcon = CHANNEL_ICONS[channel];
    const responseBadge = response && <ResponseBadge $response={response}>{response}</ResponseBadge>;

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
            <ContactButton
                type="button"
                title={status === 'Não deseja contato' ? 'Contato bloqueado' : `Contatar ${name}`}
                aria-label={
                    status === 'Não deseja contato' ? `${name}: contato bloqueado` : `Contatar ${name}`
                }
                disabled={!onContact || status === 'Não deseja contato'}
                onClick={() => onContact?.(record)}
            >
                {status === 'Não deseja contato' ? (
                    <PhoneOff size={16} aria-hidden="true" />
                ) : (
                    <Send size={16} aria-hidden="true" />
                )}
            </ContactButton>
        </Item>
    );
};

import {
    Ban,
    FileSpreadsheet,
    Mail,
    MessageCircle,
    MessageSquareReply,
    PencilLine,
    UserPlus,
    XCircle,
    type LucideIcon,
} from 'lucide-react';
import styled from 'styled-components';
import type { ContactEventType } from '../../types/contact';

const EVENT_STYLES: Record<ContactEventType, { icon: LucideIcon; background: string; color: string }> = {
    cadastro: { icon: UserPlus, background: '#ECEDF0', color: '#101114' },
    importacao: { icon: FileSpreadsheet, background: '#E8F5EE', color: '#1D6F42' },
    whatsapp: { icon: MessageCircle, background: '#E3F5EA', color: '#128C4A' },
    email: { icon: Mail, background: '#FDECEC', color: '#D7141A' },
    'sem-contato': { icon: XCircle, background: '#F3F4F6', color: '#5E6370' },
    resposta: { icon: MessageSquareReply, background: '#FFF4D6', color: '#8A5A00' },
    edicao: { icon: PencilLine, background: '#F3F4F6', color: '#5E6370' },
    bloqueio: { icon: Ban, background: '#FDECEC', color: '#B3261E' },
};

const Circle = styled.span<{ $background: string; $color: string }>`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: ${({ $background }) => $background};
    color: ${({ $color }) => $color};
`;

interface EventIconProps {
    type: ContactEventType;
    size?: number;
}

export const EventIcon = ({ type, size = 18 }: EventIconProps) => {
    const { icon: Icon, background, color } = EVENT_STYLES[type];

    return (
        <Circle $background={background} $color={color} aria-hidden="true">
            <Icon size={size} />
        </Circle>
    );
};

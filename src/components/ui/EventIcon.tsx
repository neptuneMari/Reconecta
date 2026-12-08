import {
    Ban,
    FileSpreadsheet,
    Mail,
    MessageCircle,
    MessageSquareReply,
    PencilLine,
    Phone,
    UserPlus,
    XCircle,
    type LucideIcon,
} from 'lucide-react';
import type { TipoEvento } from '../../types/cliente';
import { theme } from '../../styles/theme';
import { Circle } from './EventIcon.styles';

const EVENT_STYLES: Record<TipoEvento, { icon: LucideIcon; background: string; color: string }> = {
    cadastro: { icon: UserPlus, background: '#ECEDF0', color: theme.colors.ink },
    importacao: { icon: FileSpreadsheet, background: '#E8F5EE', color: theme.colors.excel },
    whatsapp: { icon: MessageCircle, background: theme.colors.successBg, color: theme.colors.whatsapp },
    email: { icon: Mail, background: theme.colors.primarySoft, color: theme.colors.primary },
    'sem-contato': { icon: XCircle, background: '#F3F4F6', color: theme.colors.muted },
    resposta: { icon: MessageSquareReply, background: theme.colors.warningBg, color: theme.colors.warning },
    edicao: { icon: PencilLine, background: '#F3F4F6', color: theme.colors.muted },
    bloqueio: { icon: Ban, background: theme.colors.primarySoft, color: '#B3261E' },
    ligacao: { icon: Phone, background: '#E8EAF6', color: '#3B4FA8' },
};

interface EventIconProps {
    type: TipoEvento;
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

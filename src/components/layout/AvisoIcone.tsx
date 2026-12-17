import { CalendarClock, MessageCircle, UserPlus, AlertCircle, ListTodo } from 'lucide-react';
import styled from 'styled-components';
import type { CategoriaAviso } from '../../utils/avisos';

const estilos = {
    tarefas: { icon: ListTodo, color: 'light-dark(#2563EB, #93C5FD)', bg: 'light-dark(#DBEAFE, #192E50)' },
    agenda: {
        icon: CalendarClock,
        color: 'light-dark(#A16207, #FBBF24)',
        bg: 'light-dark(#FEF3C7, #422F13)',
    },
    respostas: {
        icon: MessageCircle,
        color: 'light-dark(#15803D, #86EFAC)',
        bg: 'light-dark(#DCFCE7, #163526)',
    },
    contatos: { icon: UserPlus, color: 'light-dark(#2563EB, #93C5FD)', bg: 'light-dark(#DBEAFE, #192E50)' },
    pendencias: {
        icon: AlertCircle,
        color: 'light-dark(#7C3AED, #C4B5FD)',
        bg: 'light-dark(#EDE9FE, #30234D)',
    },
};
const Tile = styled.div<{ $color: string; $bg: string }>`
    display: grid;
    place-items: center;
    flex: 0 0 38px;
    height: 38px;
    border-radius: 11px;
    color: ${({ $color }) => $color};
    background: ${({ $bg }) => $bg};
`;
export function AvisoIcone({ categoria }: { categoria: CategoriaAviso }) {
    const { icon: Icon, color, bg } = estilos[categoria];
    return (
        <Tile $color={color} $bg={bg} aria-hidden="true">
            <Icon size={19} />
        </Tile>
    );
}

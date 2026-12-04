import { getInitials } from '../../utils/format';
import { theme } from '../../styles/theme';
import { Circle } from './Avatar.styles';

const PALETTE = [
    { background: theme.colors.primarySoft, text: '#B3261E' },
    { background: theme.colors.whatsappSoft, text: theme.colors.success },
    { background: '#E8EEFB', text: '#2849A8' },
    { background: '#FFF1DC', text: '#8A4B00' },
    { background: '#F1E9FB', text: '#6B32A8' },
    { background: '#E3F4F6', text: '#126470' },
    { background: '#ECEDF0', text: theme.colors.inkSoft },
] as const;

const pickColor = (name: string) =>
    PALETTE[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % PALETTE.length];

export const Avatar = ({ name, size = 40 }: { name: string; size?: number }) => (
    <Circle aria-hidden="true" $color={pickColor(name)} $size={size}>
        {getInitials(name)}
    </Circle>
);

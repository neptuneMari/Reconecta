import { getInitials } from '../../utils/format';
import { theme } from '../../styles/theme';
import { Circle } from './Avatar.styles';

const PALETTE = [
    { background: theme.colors.primarySoft, text: 'light-dark(#B3261E, #F28B82)' },
    { background: theme.colors.whatsappSoft, text: theme.colors.success },
    { background: 'light-dark(#E8EEFB, #172A45)', text: 'light-dark(#2849A8, #9DB2F2)' },
    { background: 'light-dark(#FFF1DC, #3A2A14)', text: 'light-dark(#8A4B00, #F2B46A)' },
    { background: 'light-dark(#F1E9FB, #2C2042)', text: 'light-dark(#6B32A8, #C9A2F2)' },
    { background: 'light-dark(#E3F4F6, #13302F)', text: 'light-dark(#126470, #6CCFD8)' },
    { background: 'light-dark(#ECEDF0, #262A31)', text: theme.colors.inkSoft },
] as const;

const pickColor = (name: string) =>
    PALETTE[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % PALETTE.length];

export const Avatar = ({ name, size = 40 }: { name: string; size?: number }) => (
    <Circle aria-hidden="true" $color={pickColor(name)} $size={size}>
        {getInitials(name)}
    </Circle>
);

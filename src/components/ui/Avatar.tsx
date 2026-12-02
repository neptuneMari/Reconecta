import styled from 'styled-components';
import { getInitials } from '../../utils/format';
import { theme } from '../../styles/theme';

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

const Circle = styled.span<{ $color: (typeof PALETTE)[number]; $size: number }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: ${({ $size }) => $size}px;
    height: ${({ $size }) => $size}px;
    border-radius: 50%;
    font-size: ${({ $size }) => ($size > 48 ? '1.1rem' : '0.82rem')};
    font-weight: 700;
    letter-spacing: 0.02em;
    background: ${({ $color }) => $color.background};
    color: ${({ $color }) => $color.text};
    box-shadow: inset 0 0 0 1px rgba(16, 17, 20, 0.04);
`;

export const Avatar = ({ name, size = 40 }: { name: string; size?: number }) => (
    <Circle aria-hidden="true" $color={pickColor(name)} $size={size}>
        {getInitials(name)}
    </Circle>
);

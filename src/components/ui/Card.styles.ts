import styled from 'styled-components';
import { moverSpotlight, spotlight } from './spotlight';

export const Card = styled.section.attrs({ onPointerMove: moverSpotlight })`
    ${spotlight}
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 12px;
    box-shadow: ${({ theme }) => theme.shadow};
    padding: ${({ theme }) => theme.layout.cardPadding};
    transition:
        border-color 200ms ease,
        box-shadow 200ms ease;
    @media (hover: hover) {
        &:hover {
            border-color: color-mix(
                in srgb,
                ${({ theme }) => theme.colors.primary} 18%,
                ${({ theme }) => theme.colors.border}
            );
        }
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: ${({ theme }) => theme.layout.cardPaddingMobile};
    }
`;

export const Header = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.md};
        font-weight: 700;
        overflow-wrap: anywhere;
    }

    p {
        margin: 2px 0 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Action = styled.div`
    margin-left: auto;
`;

export const IconTile = styled.span<{ $tone?: 'red' | 'green' | 'dark' | 'soft' }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $tone }) => ($tone === 'green' ? theme.colors.excel : theme.colors.background)};
    color: ${({ theme, $tone }) => ($tone === 'green' ? theme.colors.inverse : theme.colors.text)};
`;

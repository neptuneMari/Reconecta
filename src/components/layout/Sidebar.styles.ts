import styled from 'styled-components';

export const Aside = styled.aside`
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    height: 100vh;
    padding: 28px 16px 20px;
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.inverse};
    overflow: hidden;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        position: static;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        height: auto;
        padding: 12px 16px;
        overflow-x: auto;
    }
`;

export const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 10px 32px;
    font-size: ${({ theme }) => theme.fontSize.xl};
    font-weight: 700;
    letter-spacing: -0.02em;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        padding: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }
`;

export const Mark = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.fontSize.lg};
    font-weight: 700;
`;

export const Section = styled.p`
    margin: 0 0 10px;
    padding: 0 12px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.4);

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        display: none;
    }
`;

export const Count = styled.small<{ $active: boolean }>`
    margin-left: auto;
    min-width: 24px;
    padding: 1px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? 'rgba(255, 255, 255, 0.22)' : theme.colors.primary)};
    color: ${({ theme }) => theme.colors.inverse};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    text-align: center;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        display: none;
    }
`;

export const NavList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        flex-direction: row;
        gap: 2px;
        margin-left: auto;
    }
`;

export const NavButton = styled.button<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 48px;
    padding: 12px 16px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $active }) => ($active ? theme.colors.inkSoft : 'transparent')};
    box-shadow: ${({ theme, $active }) => ($active ? `inset 3px 0 0 ${theme.colors.primary}` : 'none')};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : 'rgba(255, 255, 255, 0.72)')};
    font-weight: ${({ $active }) => ($active ? 700 : 500)};
    text-align: left;
    cursor: pointer;
    transition:
        background 0.15s ease,
        color 0.15s ease;

    &:hover {
        color: ${({ theme }) => theme.colors.inverse};
        background: ${({ theme, $active }) => ($active ? theme.colors.inkSoft : 'rgba(255, 255, 255, 0.06)')};
    }

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        min-height: 40px;
        padding: 8px 12px;
        white-space: nowrap;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        min-height: 40px;
        padding: 8px;

        span {
            display: none;
        }
    }
`;

export const Footer = styled.div`
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin: auto 0 40px;

    > small {
        padding: 0 12px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: rgba(255, 255, 255, 0.45);
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        display: none;
    }
`;

export const Meter = styled.div<{ $warning: boolean }>`
    padding: 14px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.inkSoft};

    div {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 10px;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: rgba(255, 255, 255, 0.65);
    }

    strong {
        color: ${({ theme }) => theme.colors.inverse};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-variant-numeric: tabular-nums;
    }

    progress {
        display: block;
        width: 100%;
        height: 6px;
        border: 0;
        border-radius: ${({ theme }) => theme.radius.pill};
        overflow: hidden;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
    }

    progress::-webkit-progress-bar {
        background: rgba(255, 255, 255, 0.1);
    }

    progress::-webkit-progress-value {
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme, $warning }) => ($warning ? '#F5A524' : theme.colors.whatsapp)};
    }

    progress::-moz-progress-bar {
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme, $warning }) => ($warning ? '#F5A524' : theme.colors.whatsapp)};
    }
`;

export const Tagline = styled.button`
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: calc(100% - 4px);
    margin: -22px 2px 28px;
    padding: 4px 8px;
    border: 1px dashed transparent;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: none;
    color: rgba(255, 255, 255, 0.6);
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-align: left;
    cursor: pointer;

    span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    svg {
        flex-shrink: 0;
        opacity: 0.7;
    }

    &:hover,
    &:focus-visible,
    &[data-padrao='true'] {
        border-color: rgba(255, 255, 255, 0.35);
        color: #fff;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        display: none;
    }
`;

import styled, { css, keyframes } from 'styled-components';

const tooltip = css`
    &[data-tooltip] {
        position: relative;
    }

    &[data-tooltip]:hover::after,
    &[data-tooltip]:focus-visible::after {
        content: attr(data-tooltip);
        position: absolute;
        top: 50%;
        left: calc(100% + 12px);
        z-index: 40;
        transform: translateY(-50%);
        padding: 6px 10px;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.ink};
        box-shadow: ${({ theme }) => theme.shadowHover};
        color: ${({ theme }) => theme.colors.inverse};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
    }
`;

const slideIn = keyframes`
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
`;

const fadeIn = keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
`;

export const Aside = styled.aside<{ $iconOnly: boolean; $drawer: boolean }>`
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.inverse};

    ${({ $drawer, theme }) =>
        $drawer &&
        css`
            position: fixed;
            inset: 0 auto 0 0;
            z-index: 60;
            width: min(${theme.sidebarWidth}, 86vw);
            box-shadow: 8px 0 24px rgba(0, 0, 0, 0.25);
            animation: ${slideIn} 0.18s ease-out;
        `}
`;

export const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 59;
    background: rgba(16, 17, 20, 0.5);
    animation: ${fadeIn} 0.18s ease-out;
`;

export const Head = styled.div<{ $iconOnly: boolean }>`
    position: relative;
    display: grid;
    gap: 6px;
    padding: ${({ $iconOnly }) => ($iconOnly ? '24px 0 20px' : '24px 16px 20px')};
    justify-items: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'stretch')};
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

export const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 6px;
    font-size: ${({ theme }) => theme.fontSize.lg};
    font-weight: 700;
    letter-spacing: -0.02em;
`;

export const Mark = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.fontSize.lg};
    font-weight: 700;
`;

export const CloseButton = styled.button`
    position: absolute;
    top: 22px;
    right: 12px;
    display: inline-flex;
    padding: 8px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: transparent;
    color: rgba(255, 255, 255, 0.72);
    cursor: pointer;

    &:hover {
        background: rgba(255, 255, 255, 0.08);
        color: ${({ theme }) => theme.colors.inverse};
    }

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }
`;

export const Tagline = styled.button`
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: 100%;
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
`;

export const Content = styled.div<{ $iconOnly: boolean }>`
    flex: 1;
    min-height: 0;
    /* Só ícones: sem rolagem, para as dicas flutuantes não serem cortadas. */
    overflow-y: ${({ $iconOnly }) => ($iconOnly ? 'visible' : 'auto')};
    padding: 16px 12px;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
`;

export const Group = styled.div<{ $iconOnly: boolean }>`
    & + & {
        margin-top: 18px;
        ${({ $iconOnly }) =>
            $iconOnly &&
            css`
                padding-top: 14px;
                border-top: 1px solid rgba(255, 255, 255, 0.08);
            `}
    }

    h2 {
        margin: 0 0 6px;
        padding: 0 12px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.4);

        ${({ $iconOnly }) =>
            $iconOnly &&
            css`
                position: absolute;
                width: 1px;
                height: 1px;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
            `}
    }
`;

export const NavList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const NavButton = styled.button<{ $active: boolean; $iconOnly: boolean }>`
    display: flex;
    align-items: center;
    justify-content: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'flex-start')};
    gap: 12px;
    width: 100%;
    min-height: 44px;
    padding: ${({ $iconOnly }) => ($iconOnly ? '10px' : '10px 12px')};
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

    > span {
        display: ${({ $iconOnly }) => ($iconOnly ? 'none' : 'inline')};
    }

    &:hover {
        color: ${({ theme }) => theme.colors.inverse};
        background: ${({ theme, $active }) => ($active ? theme.colors.inkSoft : 'rgba(255, 255, 255, 0.06)')};
    }

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }

    ${tooltip}
`;

export const Count = styled.small<{ $active: boolean; $iconOnly: boolean }>`
    margin-left: auto;
    min-width: 22px;
    padding: 1px 7px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.14)')};
    color: ${({ theme }) => theme.colors.inverse};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;

    ${({ $iconOnly, theme }) =>
        $iconOnly &&
        css`
            position: absolute;
            top: 4px;
            right: 6px;
            min-width: 18px;
            padding: 0 5px;
            background: ${theme.colors.primary};
            font-size: 0.65rem;
            line-height: 18px;
        `}
`;

export const Footer = styled.div<{ $iconOnly: boolean }>`
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
`;

export const Meter = styled.div<{ $warning: boolean; $iconOnly?: boolean }>`
    padding: ${({ $iconOnly }) => ($iconOnly ? '8px 6px' : '12px')};
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.inkSoft};
    text-align: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'left')};

    div {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 10px;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: rgba(255, 255, 255, 0.65);
    }

    strong {
        display: block;
        color: ${({ theme }) => theme.colors.inverse};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-variant-numeric: tabular-nums;
    }

    progress {
        display: block;
        width: 100%;
        height: 6px;
        margin-top: ${({ $iconOnly }) => ($iconOnly ? '6px' : '0')};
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

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }

    ${tooltip}
`;

export const Collapse = styled.button<{ $iconOnly: boolean }>`
    display: flex;
    align-items: center;
    justify-content: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'flex-start')};
    gap: 12px;
    min-height: 40px;
    padding: 8px 12px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: transparent;
    color: rgba(255, 255, 255, 0.55);
    font-size: ${({ theme }) => theme.fontSize.sm};
    cursor: pointer;

    &:hover {
        background: rgba(255, 255, 255, 0.06);
        color: ${({ theme }) => theme.colors.inverse};
    }

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }

    ${tooltip}
`;

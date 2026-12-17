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
    z-index: 25;
    top: 8px;
    display: flex;
    flex-direction: column;
    height: calc(100vh - 16px);
    height: calc(100dvh - 16px);
    overflow: visible;
    background: ${({ theme }) => theme.colors.sidebar};
    border-radius: 12px;
    border: 1px solid ${({ theme }) => theme.sidebarColors.border};
    color: ${({ theme }) => theme.sidebarColors.text};

    ${({ $drawer, theme }) =>
        $drawer &&
        css`
            position: fixed;
            height: 100dvh;
            border-radius: 0;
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

export const Head = styled.div<{ $iconOnly: boolean; $drawer?: boolean }>`
    position: relative;
    display: grid;
    gap: 10px;
    padding: ${({ $iconOnly }) => ($iconOnly ? '16px 0 12px' : '16px 14px 12px')};
    padding-right: ${({ $drawer }) => ($drawer ? '52px' : undefined)};
    justify-items: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'stretch')};
`;

export const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 4px;
    min-width: 0;
`;

export const BrandText = styled.div`
    display: grid;
    min-width: 0;
    line-height: 1.15;

    strong {
        font-size: 1.3rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        color: ${({ theme }) => theme.sidebarColors.text};
    }

    small {
        margin-top: 3px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 500;
        color: ${({ theme }) => theme.sidebarColors.muted};
        white-space: nowrap;
    }
`;

export const Mark = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.primary};
    box-shadow: none;
    color: #fff;
`;

export const CloseButton = styled.button`
    position: absolute;
    top: 24px;
    right: 12px;
    display: inline-flex;
    padding: 8px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: transparent;
    color: ${({ theme }) => theme.sidebarColors.muted};
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.sidebarColors.hover};
        color: ${({ theme }) => theme.sidebarColors.text};
    }
`;

export const Tagline = styled.button`
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: 100%;
    padding: 6px 10px;
    border: 1px dashed transparent;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.sidebarColors.hover};
    color: ${({ theme }) => theme.sidebarColors.muted};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 500;
    text-align: left;
    cursor: pointer;

    span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    svg {
        flex-shrink: 0;
        margin-left: auto;
        opacity: 0.7;
    }

    &:hover,
    &:focus-visible,
    &[data-padrao='true'] {
        border-color: ${({ theme }) => theme.sidebarColors.border};
        color: ${({ theme }) => theme.sidebarColors.text};
    }
`;

export const Content = styled.div<{ $iconOnly: boolean }>`
    position: relative;
    z-index: 1;
    flex: 1;
    min-height: 0;
    overflow-y: ${({ $iconOnly }) => ($iconOnly ? 'visible' : 'auto')};
    padding: 6px 14px 16px;
    scrollbar-width: thin;
    scrollbar-color: #555 transparent;
`;

export const Group = styled.div<{ $iconOnly: boolean }>`
    & + & {
        margin-top: 14px;
        ${({ $iconOnly, theme }) =>
            $iconOnly &&
            css`
                padding-top: 14px;
                border-top: 1px solid ${theme.sidebarColors.border};
            `}
    }

    h2 {
        margin: 0 0 8px;
        padding: 0 12px;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: ${({ theme }) => theme.sidebarColors.muted};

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
    gap: 4px;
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
    min-height: 38px;
    padding: ${({ $iconOnly }) => ($iconOnly ? '9px' : '8px 10px')};
    border: 0;
    border-radius: 8px;
    background: ${({ $active }) => ($active ? 'rgba(204,0,27,.22)' : 'transparent')};
    box-shadow: none;
    color: ${({ theme, $active }) => ($active ? '#fff' : theme.sidebarColors.muted)};
    font-weight: ${({ $active }) => ($active ? 600 : 500)};
    text-align: left;
    cursor: pointer;
    transition:
        background 0.15s ease,
        color 0.15s ease;

    > span {
        display: ${({ $iconOnly }) => ($iconOnly ? 'none' : 'inline')};
    }

    &:hover {
        color: ${({ theme, $active }) => ($active ? '#fff' : theme.sidebarColors.text)};
        background: ${({ theme, $active }) => ($active ? 'rgba(204,0,27,.32)' : theme.sidebarColors.hover)};
    }

    ${tooltip}
`;

export const Count = styled.small<{ $active: boolean; $iconOnly: boolean }>`
    margin-left: auto;
    min-width: 22px;
    padding: 1px 7px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? 'rgba(255, 255, 255, 0.25)' : theme.colors.primary)};
    color: #fff;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;

    ${({ $iconOnly, theme }) =>
        $iconOnly &&
        css`
            position: absolute;
            top: 3px;
            right: 5px;
            min-width: 18px;
            padding: 0 5px;
            background: ${theme.colors.primary};
            font-size: 0.65rem;
            line-height: 18px;
        `}
`;

export const Footer = styled.div<{ $iconOnly: boolean }>`
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: ${({ $iconOnly }) => ($iconOnly ? '12px 10px 18px' : '12px 14px 18px')};
`;

export const Meter = styled.div<{ $warning: boolean; $iconOnly?: boolean }>`
    padding: ${({ $iconOnly }) => ($iconOnly ? '8px 6px' : '14px')};
    border: 1px solid ${({ theme }) => theme.sidebarColors.border};
    border-radius: 8px;
    background: ${({ theme }) => theme.sidebarColors.hover};
    text-align: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'left')};

    div {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 10px;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
        color: ${({ theme }) => theme.sidebarColors.text};
    }

    strong {
        display: block;
        color: ${({ theme }) => theme.sidebarColors.text};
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
        background: ${({ theme }) => theme.sidebarColors.hover};
    }

    progress::-webkit-progress-bar {
        background: ${({ theme }) => theme.sidebarColors.hover};
    }

    progress::-webkit-progress-value {
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme, $warning }) => ($warning ? '#F5A524' : theme.colors.primary)};
    }

    progress::-moz-progress-bar {
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme, $warning }) => ($warning ? '#F5A524' : theme.colors.primary)};
    }

    ${tooltip}
`;

export const Collapse = styled.button<{ $iconOnly: boolean }>`
    display: flex;
    align-items: center;
    justify-content: ${({ $iconOnly }) => ($iconOnly ? 'center' : 'flex-start')};
    gap: 12px;
    min-height: 40px;
    padding: 8px 14px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: ${({ theme }) => theme.sidebarColors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.sidebarColors.hover};
        color: ${({ theme }) => theme.sidebarColors.text};
    }

    ${tooltip}
`;

export const Curva = styled.svg`
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 150px;
    pointer-events: none;
`;

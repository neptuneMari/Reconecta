import styled, { css, keyframes } from 'styled-components';
import type { UrgenciaAviso } from '../../utils/avisos';

export const Wrapper = styled.div`
    position: relative;
`;

export const BellButton = styled.button`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;

    &:hover {
        border-color: ${({ theme }) => theme.colors.text};
    }
`;

export const Count = styled.span`
    position: absolute;
    top: -2px;
    right: -2px;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border: 2px solid ${({ theme }) => theme.colors.surface};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    line-height: 16px;
`;

const subir = keyframes`
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
`;

const aparecerMenu = keyframes`
    from { opacity: 0; transform: translateY(-4px) scale(.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
`;

export const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 69;
    background: rgba(16, 17, 20, 0.5);
`;

export const Panel = styled.div<{ $sheet: boolean }>`
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    z-index: 30;
    display: flex;
    flex-direction: column;
    width: min(460px, calc(100vw - 32px));
    max-height: min(680px, calc(100vh - 100px));
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.elevation.overlay};
    transform-origin: top right;
    animation: ${aparecerMenu} ${({ theme }) => theme.motion.normal} ${({ theme }) => theme.motion.ease};
    overflow: hidden;

    ${({ $sheet }) =>
        $sheet &&
        css`
            position: fixed;
            inset: auto 0 0 0;
            z-index: 70;
            width: 100%;
            max-height: 85vh;
            border-radius: 16px 16px 0 0;
            animation: ${subir} 0.2s ease-out;

            &::before {
                content: '';
                align-self: center;
                width: 40px;
                height: 4px;
                margin-top: 8px;
                border-radius: 2px;
                background: ${({ theme }) => theme.colors.borderStrong};
            }
        `}
`;

export const PanelHead = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 16px 6px;

    h2 {
        margin: 0 auto 0 0;
        font-size: ${({ theme }) => theme.fontSize.md};
    }

    button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 32px;
        padding: 4px 8px;
        border: 0;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: transparent;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
        cursor: pointer;

        &:hover {
            background: ${({ theme }) => theme.colors.background};
            color: ${({ theme }) => theme.colors.text};
        }
    }
`;

export const Tabs = styled.div`
    display: flex;
    gap: 4px;
    padding: 0 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const Tab = styled.button<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 4px;
    margin-right: 12px;
    border: 0;
    border-bottom: 2px solid ${({ theme, $active }) => ($active ? theme.colors.primary : 'transparent')};
    background: transparent;
    color: ${({ theme, $active }) => ($active ? theme.colors.text : theme.colors.muted)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: ${({ $active }) => ($active ? 700 : 500)};
    cursor: pointer;

    small {
        min-width: 20px;
        padding: 0 6px;
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme }) => theme.colors.background};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-align: center;
    }
`;

export const List = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 10px;
    overflow-y: auto;
    list-style: none;
`;

const TOM: Record<UrgenciaAviso, (theme: import('styled-components').DefaultTheme) => string> = {
    atrasado: (theme) => theme.colors.danger,
    hoje: () => '#D99A00',
    info: (theme) => theme.colors.borderStrong,
};

export const Item = styled.li<{ $urgencia: UrgenciaAviso; $lido: boolean }>`
    position: relative;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-left: 3px solid ${({ theme, $urgencia }) => TOM[$urgencia](theme)};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $lido }) => ($lido ? theme.colors.surface : theme.colors.surfaceMuted)};
`;

export const ItemMain = styled.button`
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 12px 38px 12px 12px;
    color: ${({ theme }) => theme.colors.text};
    transition: background 150ms ease;
    > div:nth-child(2) {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }
    border: 0;
    background: transparent;
    text-align: left;
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.background};
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    > svg {
        flex-shrink: 0;
        margin-left: auto;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Dismiss = styled.button`
    position: absolute;
    top: 10px;
    right: 6px;
    display: inline-flex;
    padding: 6px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: ${({ theme }) => theme.colors.muted};
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.background};
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Pessoas = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0 12px 12px 12px;

    > button {
        align-self: flex-start;
        padding: 4px 0;
        border: 0;
        background: none;
        color: ${({ theme }) => theme.colors.primary};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
        cursor: pointer;
    }
`;

export const Pessoa = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 0;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }

    > div {
        flex: 1;
        min-width: 0;
    }

    strong,
    small {
        display: block;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
    }

    button {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
        min-height: 32px;
        padding: 4px 10px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        cursor: pointer;

        &:hover {
            border-color: ${({ theme }) => theme.colors.text};
        }
    }

    button:first-of-type {
        border-color: ${({ theme }) => theme.colors.primary};
        background: ${({ theme }) => theme.colors.primary};
        color: ${({ theme }) => theme.colors.inverse};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        button {
            min-height: 40px;
        }
    }
`;

export const Empty = styled.p`
    margin: 0;
    padding: 20px 16px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

export const Categorias = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 10px 16px 0;
`;

export const Categoria = styled.button<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 30px;
    padding: 4px 12px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.primaryHover : theme.colors.text)};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    cursor: pointer;

    small {
        color: ${({ theme }) => theme.colors.muted};
        font-size: inherit;
    }
`;

export const Etiqueta = styled.small`
    display: block;
    margin-bottom: 2px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
`;

export const GroupLabel = styled.div`
    padding: 8px 12px 0;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
    font-weight: 600;
    & ~ ${Dismiss} {
        top: 32px;
    }
`;
export const UnreadDot = styled.i`
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primary};
    margin-right: 6px;
    vertical-align: middle;
`;

export const FilterRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 16px;
    select {
        flex: 1 1 140px;
        min-width: 0;
        padding: 8px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

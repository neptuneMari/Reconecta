import styled, { css } from 'styled-components';
import type { AppTheme } from '../../styles/theme';

import type { Tom } from '../../utils/planner';

export type { Tom };

export const tons = (theme: AppTheme): Record<Tom, { background: string; text: string; strong: string }> => ({
    agendado: { background: '#E3EEFB', text: '#1F4E8A', strong: '#3B6FC4' },
    previsto: { background: theme.colors.warningBg, text: theme.colors.warning, strong: '#E0A100' },
    atrasado: {
        background: theme.colors.primarySoft,
        text: theme.colors.danger,
        strong: theme.colors.primary,
    },
    feito: { background: theme.colors.successBg, text: theme.colors.success, strong: theme.colors.whatsapp },
});

export const Header = styled.section`
    overflow: hidden;
    margin-bottom: 24px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`;

export const Band = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 18px 22px;
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.inverse};

    h2 {
        margin: 0 auto 0 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
        font-weight: 700;
    }
`;

export const NavButtons = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 36px;
        min-height: 36px;
        padding: 6px 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: ${({ theme }) => theme.radius.sm};
        background: transparent;
        color: inherit;
        font-weight: 600;
        cursor: pointer;

        &:hover {
            background: rgba(255, 255, 255, 0.08);
        }
    }
`;

export const Views = styled.div`
    display: inline-flex;
    padding: 3px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: rgba(255, 255, 255, 0.1);
`;

export const ViewOption = styled.button<{ $active: boolean }>`
    min-height: 32px;
    padding: 4px 14px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primary : 'transparent')};
    color: ${({ theme }) => theme.colors.inverse};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
    cursor: pointer;
`;

export const Stats = styled.dl`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    div {
        padding: 14px 22px;
        border-right: 1px solid ${({ theme }) => theme.colors.border};

        &:last-child {
            border-right: 0;
        }
    }

    dt {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
    }

    dd {
        margin: 2px 0 0;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 700;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));

        div {
            padding: 10px 14px;
        }
    }
`;

export const Stat = styled.div<{ $tom: Tom }>`
    dd {
        color: ${({ theme, $tom }) => tons(theme)[$tom].strong};
    }
`;

export const Toolbar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
    padding: 12px 22px;
`;

export const Busca = styled.label`
    position: relative;
    display: flex;
    align-items: center;
    flex: 1 1 220px;
    max-width: 320px;

    svg {
        position: absolute;
        left: 10px;
        color: ${({ theme }) => theme.colors.muted};
        pointer-events: none;
    }

    input {
        width: 100%;
        min-height: 36px;
        padding: 6px 10px 6px 34px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme }) => theme.colors.surface};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        max-width: none;
    }
`;

export const Filtros = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
`;

export const FiltroTom = styled.button<{ $tom: Tom; $off: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 4px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $tom, $off }) => ($off ? theme.colors.surface : tons(theme)[$tom].background)};
    color: ${({ theme, $tom, $off }) => ($off ? theme.colors.muted : tons(theme)[$tom].text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    text-decoration: ${({ $off }) => ($off ? 'line-through' : 'none')};
    cursor: pointer;
`;

export const CanalSelect = styled.select`
    min-height: 32px;
    padding: 4px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
`;

export const NovoAgendamento = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 14px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font-weight: 700;
    cursor: pointer;

    &:hover {
        filter: brightness(1.08);
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 20;
        min-height: 52px;
        padding: 0 18px;
        border-radius: ${({ theme }) => theme.radius.pill};
        box-shadow: ${({ theme }) => theme.shadowHover};
    }
`;

export const Swatch = styled.span<{ $tom: Tom }>`
    width: 10px;
    height: 10px;
    border-radius: 3px;
    background: ${({ theme, $tom }) => tons(theme)[$tom].strong};
`;

export const Chip = styled.span<{ $tom: Tom; $draggable?: boolean }>`
    display: block;
    overflow: hidden;
    padding: 3px 7px;
    border-left: 3px solid ${({ theme, $tom }) => tons(theme)[$tom].strong};
    border-radius: ${({ theme }) => theme.radius.xs};
    background: ${({ theme, $tom }) => tons(theme)[$tom].background};
    color: ${({ theme, $tom }) => tons(theme)[$tom].text};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    white-space: nowrap;
    text-overflow: ellipsis;
    cursor: ${({ $draggable }) => ($draggable ? 'grab' : 'pointer')};
`;

export const DoneCount = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: ${({ theme }) => theme.colors.success};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
`;

export const TaskCard = styled.li<{ $tom: Tom }>`
    display: grid;
    gap: 6px;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-left: 4px solid ${({ theme, $tom }) => tons(theme)[$tom].strong};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    list-style: none;

    header {
        display: flex;
        align-items: flex-start;
        gap: 8px;
    }

    header > svg {
        flex-shrink: 0;
        margin-top: 2px;
        color: ${({ theme, $tom }) => tons(theme)[$tom].strong};
    }

    strong {
        display: block;
        line-height: 1.3;
    }

    small {
        display: block;
        color: ${({ theme, $tom }) => tons(theme)[$tom].text};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
    }

    p {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-style: italic;
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const TaskActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 6px;

    button,
    a {
        min-height: 32px;
        padding: 4px 10px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

export const Adiar = styled.div`
    display: flex;
    align-items: center;
    gap: 2px;
    margin-right: auto;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;

    button {
        min-height: 28px;
        padding: 2px 8px;
        font-size: ${({ theme }) => theme.fontSize.xs};
    }
`;

export const DoneRow = styled.li`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px dashed ${({ theme }) => theme.colors.border};
    list-style: none;
    font-size: ${({ theme }) => theme.fontSize.sm};

    &:last-child {
        border-bottom: 0;
    }

    div {
        min-width: 0;
    }

    strong,
    span {
        display: block;
    }

    span,
    time {
        color: ${({ theme }) => theme.colors.muted};
    }

    time {
        margin-left: auto;
        font-size: ${({ theme }) => theme.fontSize.xs};
        white-space: nowrap;
    }
`;

export const List = styled.ul`
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
`;

export const SectionTitle = styled.h3`
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 10px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${({ theme }) => theme.colors.muted};

    span {
        padding: 0 8px;
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme }) => theme.colors.background};
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Empty = styled.p`
    margin: 0;
    padding: 12px;
    border: 1px dashed ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-align: center;
`;

export const Panel = styled.section`
    padding: 20px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`;

export const dropTarget = (isTarget: boolean) =>
    isTarget &&
    css`
        background: ${({ theme }) => theme.colors.successBg} !important;
        box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.success};
    `;

export const hachurado = css`
    background-image: repeating-linear-gradient(
        -45deg,
        transparent 0 6px,
        ${({ theme }) => theme.colors.border} 6px 7px
    );
`;

export const Feriado = styled.span`
    display: block;
    overflow: hidden;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    white-space: nowrap;
    text-overflow: ellipsis;
`;

export const EmptyAction = styled.div`
    display: grid;
    justify-items: center;
    gap: 10px;
    padding: 20px 12px;
    border: 1px dashed ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-align: center;

    p {
        margin: 0;
    }
`;

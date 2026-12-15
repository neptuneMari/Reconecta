import styled, { css } from 'styled-components';
import type { AppTheme } from '../../styles/theme';

import type { Tom } from '../../utils/planner';

export type { Tom };

export const tons = (theme: AppTheme): Record<Tom, { background: string; text: string; strong: string }> => ({
    agendado: {
        background: 'light-dark(#DDE9FB, #1A2D4D)',
        text: 'light-dark(#1F3F7A, #9DBCF5)',
        strong: '#2F6BD8',
    },
    previsto: {
        background: 'light-dark(#FCEFC9, #3A2F12)',
        text: 'light-dark(#6B4A00, #EAC46A)',
        strong: '#E5A400',
    },
    atrasado: {
        background: 'light-dark(#FAD9DA, #4A1D21)',
        text: 'light-dark(#9E1B20, #F59A9E)',
        strong: theme.colors.primary,
    },
    feito: {
        background: 'light-dark(#DBF1E2, #173622)',
        text: 'light-dark(#17603A, #6FD39A)',
        strong: '#1B8A4A',
    },
});

export const cartao = css`
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: 0 1px 3px rgba(16, 17, 20, 0.05);
`;

export const NovoAgendamento = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 10px 20px;
    border: 0;
    border-radius: 10px;
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    box-shadow: 0 2px 6px rgba(215, 20, 26, 0.25);
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.primaryHover};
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

export type TomNumero = 'hoje' | 'atrasado' | 'feito' | 'frente';

const COR_NUMERO: Record<TomNumero, string> = {
    hoje: '#D7141A',
    atrasado: '#E8590C',
    feito: '#1B8A4A',
    frente: '#6D4BC4',
};

export const Numeros = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

export const Numero = styled.button<{ $tone: TomNumero; $alerta?: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    padding: 4px 14px 4px 10px;
    border: 1px solid
        ${({ theme, $alerta }) => ($alerta ? 'light-dark(#F5B38A, #7A3C14)' : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $alerta }) => ($alerta ? 'light-dark(#FFF1E6, #33200F)' : theme.colors.surface)};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    white-space: nowrap;
    cursor: pointer;

    svg {
        flex-shrink: 0;
        color: ${({ $tone }) => COR_NUMERO[$tone]};
    }

    strong {
        font-size: 1rem;
        font-weight: 700;
    }

    &:hover {
        border-color: ${({ theme }) => theme.colors.borderStrong};
    }
`;

export const Toolbar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 12px;
    margin-bottom: 16px;

    > ${Numeros} {
        margin-right: auto;
    }
`;

export const BotaoFiltros = styled.button<{ $active: boolean }>`
    ${cartao}
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 46px;
    padding: 8px 16px;
    border-color: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;

    span {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ theme }) => theme.colors.primary};
        color: ${({ theme }) => theme.colors.inverse};
        font-size: ${({ theme }) => theme.fontSize.xs};
    }

    &:hover {
        border-color: ${({ theme }) => theme.colors.borderStrong};
    }
`;

export const PainelFiltros = styled.div`
    ${cartao}
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;
    margin: -6px 0 16px;
    padding: 10px 12px;
`;

export const Busca = styled.label`
    ${cartao}
    position: relative;
    display: flex;
    align-items: center;
    flex: 1 1 260px;
    max-width: 320px;

    svg {
        position: absolute;
        left: 14px;
        color: ${({ theme }) => theme.colors.text};
        pointer-events: none;
    }

    input {
        width: 100%;
        min-height: 46px;
        padding: 8px 14px 8px 46px;
        border: 0;
        border-radius: 12px;
        background: transparent;
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    input::placeholder {
        color: ${({ theme }) => theme.colors.muted};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        max-width: none;
    }
`;

export const Filtros = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 6px;
`;

export const FiltroTom = styled.button<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    padding: 4px 12px;
    border: 1px solid
        ${({ theme, $active }) => ($active ? 'light-dark(#F08A8D, #8E3438)' : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.surface)};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 500;
    cursor: pointer;

    &:hover {
        border-color: ${({ theme, $active }) => ($active ? 'light-dark(#F08A8D, #8E3438)' : theme.colors.borderStrong)};
    }
`;

export const Legenda = styled.ul`
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin: 0;
    padding: 10px 14px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    list-style: none;

    li {
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }
`;

export const Swatch = styled.span<{ $tone: Tom }>`
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${({ theme, $tone }) => tons(theme)[$tone].strong};
`;

export const Canal = styled.label`
    display: flex;
    align-items: center;
    gap: 12px;
    padding-left: 16px;
    border-left: 1px solid ${({ theme }) => theme.colors.border};
    font-size: ${({ theme }) => theme.fontSize.sm};

    select {
        ${cartao}
        min-width: 120px;
        min-height: 40px;
        padding: 6px 36px 6px 14px;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2315161A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 12px center;
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
        cursor: pointer;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding-left: 0;
        border-left: 0;
    }
`;

export const AreaAgenda = styled.div`
    container: agenda / inline-size;
`;

export const Corpo = styled.div<{ $side: boolean }>`
    display: grid;
    grid-template-columns: ${({ $side }) => ($side ? 'minmax(0, 1fr) minmax(260px, 320px)' : 'minmax(0, 1fr)')};
    align-items: start;
    gap: 16px;

    > div {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
        min-width: 0;
    }

    > section:last-child {
        position: sticky;
        top: 92px;
        max-height: calc(100vh - 108px);
        overflow-y: auto;
    }

    @container agenda (max-width: 860px) {
        grid-template-columns: minmax(0, 1fr);

        > section:last-child {
            position: static;
            max-height: none;
        }
    }
`;

export const Calendario = styled.section`
    ${cartao}
    overflow: hidden;
    container: calendario / inline-size;
`;

export const CalendarioTopo = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 12px 12px 12px 14px;

    h2 {
        margin: 0 auto 0 10px;
        font-size: 1.125rem;
        font-weight: 700;
    }
`;

export const NavButtons = styled.div`
    display: flex;
    gap: 6px;

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 30px;
        height: 30px;
        padding: 0;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        cursor: pointer;

        &:hover {
            border-color: ${({ theme }) => theme.colors.borderStrong};
        }
    }
`;

export const Views = styled.div`
    display: inline-flex;
    overflow: hidden;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 8px;
`;

export const ViewOption = styled.button<{ $active: boolean }>`
    min-width: 44px;
    min-height: 30px;
    padding: 4px 16px;
    border: 0;
    border-left: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : theme.colors.text)};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 500;
    cursor: pointer;

    &:first-child {
        border-left: 0;
    }

    &:hover {
        background: ${({ theme, $active }) => ($active ? theme.colors.primaryHover : theme.colors.background)};
    }
`;

export const Chip = styled.span<{ $tone: Tom; $draggable?: boolean }>`
    display: block;
    overflow: hidden;
    max-width: 100%;
    padding: 4px 8px;
    border-radius: 6px;
    background: ${({ theme, $tone }) => tons(theme)[$tone].background};
    color: ${({ theme, $tone }) => tons(theme)[$tone].text};
    font-size: 0.6875rem;
    font-weight: 500;
    line-height: 1.35;
    white-space: nowrap;
    text-overflow: ellipsis;
    cursor: ${({ $draggable }) => ($draggable ? 'grab' : 'default')};
`;

export const DoneCount = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: ${({ theme }) => theme.colors.success};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
`;

export const TaskCard = styled.li<{ $tone: Tom }>`
    display: grid;
    gap: 6px;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-left: 4px solid ${({ theme, $tone }) => tons(theme)[$tone].strong};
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
        color: ${({ theme, $tone }) => tons(theme)[$tone].strong};
    }

    strong {
        display: block;
        line-height: 1.3;
    }

    small {
        display: block;
        color: ${({ theme, $tone }) => tons(theme)[$tone].text};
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

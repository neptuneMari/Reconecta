import styled from 'styled-components';
import { cartao } from '../agenda/Planner.styles';

const seta = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2315161A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export const Barra = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
`;

export const Rapidos = styled.div`
    ${cartao}
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    min-height: 50px;
    padding: 6px 8px 6px 12px;

    > span {
        margin-right: 4px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
    }
`;

export const Pilula = styled.button<{ $active: boolean }>`
    min-height: 30px;
    padding: 4px 10px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : theme.colors.text)};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;

    &:hover {
        border-color: ${({ theme, $active }) => ($active ? theme.colors.primaryHover : theme.colors.borderStrong)};
    }
`;

export const Campo = styled.label<{ $largo?: boolean }>`
    ${cartao}
    position: relative;
    display: grid;
    grid-template-columns: ${({ $largo }) => ($largo ? 'auto 1fr' : '1fr')};
    align-items: center;
    column-gap: 8px;
    width: ${({ $largo }) => ($largo ? '172px' : '140px')};
    padding: 6px 12px 6px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        flex: 1 1 calc(50% - 4px);
        width: auto;
        min-width: 0;
    }

    > span {
        grid-column: 1 / -1;
        font-size: 0.6875rem;
        font-weight: 600;
    }

    > svg {
        color: ${({ theme }) => theme.colors.text};
    }

    select {
        width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        min-height: 22px;
        padding: 0 24px 0 0;
        border: 0;
        appearance: none;
        background: ${seta} no-repeat right center;
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.xs};
        cursor: pointer;
    }
`;

export const Busca = styled.label`
    ${cartao}
    position: relative;
    display: flex;
    align-items: center;
    flex: 1 1 140px;
    min-width: 140px;
    max-width: 240px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        max-width: none;
    }
    margin-left: auto;

    svg {
        position: absolute;
        left: 12px;
        pointer-events: none;
    }

    input {
        width: 100%;
        min-height: 40px;
        padding: 6px 12px 6px 38px;
        border: 0;
        border-radius: 12px;
        background: transparent;
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.xs};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        max-width: none;
        margin-left: 0;
    }
`;

export const BotaoFiltros = styled.button`
    ${cartao}
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 42px;
    padding: 6px 14px;
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    cursor: pointer;

    &:hover,
    &[aria-expanded='true'] {
        border-color: ${({ theme }) => theme.colors.borderStrong};
    }
`;

export const Selo = styled.span`
    position: absolute;
    top: -7px;
    right: -7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 4px;
    border: 2px solid ${({ theme }) => theme.colors.background};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font-size: 0.625rem;
    font-weight: 700;
`;

export const Popover = styled.div`
    ${cartao}
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    z-index: 15;
    display: grid;
    gap: 14px;
    width: 260px;
    padding: 14px;
    box-shadow: 0 12px 28px rgba(16, 17, 20, 0.14);
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;

    label,
    > div {
        display: grid;
        gap: 6px;
    }

    > strong {
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 800;
    }

    hr {
        width: 100%;
        margin: 0;
        border: 0;
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }

    select {
        min-height: 34px;
        padding: 4px 30px 4px 10px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        appearance: none;
        background: ${({ theme }) => theme.colors.surface} ${seta} no-repeat right 10px center;
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-weight: 400;
    }

    > button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 34px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        cursor: pointer;

        &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
    }
`;

export const Visao = styled.div`
    display: grid !important;
    grid-template-columns: 1fr 1fr;
    overflow: hidden;
    gap: 0 !important;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 8px;

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 32px;
        border: 0;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        font: inherit;
        font-weight: 500;
        cursor: pointer;

        &[aria-pressed='true'] {
            background: ${({ theme }) => theme.colors.primary};
            color: ${({ theme }) => theme.colors.inverse};
        }
    }
`;

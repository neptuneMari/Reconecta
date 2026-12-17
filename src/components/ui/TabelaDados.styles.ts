import styled, { css } from 'styled-components';

export const Scroll = styled.div`
    position: relative;
    overflow: auto;
    max-height: 560px;
    overscroll-behavior-x: contain;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    &.clientes-table {
        container: clientes / inline-size;
        max-height: 65vh;
    }
    &.clientes-table input[type='checkbox'] {
        width: 16px;
        height: 16px;
        accent-color: ${({ theme }) => theme.colors.primary};
    }
    &[data-density='compacta'] :is(th, td) {
        padding-block: ${({ theme }) => theme.table.compactPadding};
    }
    &[data-density='confortavel'] :is(th, td) {
        padding-block: ${({ theme }) => theme.table.comfortablePadding};
    }
    @container clientes (max-width: 1000px) {
        [data-col='respostas'] {
            display: none;
        }
    }
    @container clientes (max-width: 980px) {
        [data-col='contato'] {
            display: none;
        }
    }
    @container clientes (max-width: 760px) {
        [data-col='channel'],
        [data-col='ultimoContato'] {
            display: none;
        }
    }
`;

const cell = css`
    padding: ${({ theme }) => theme.table.comfortablePadding} 14px;
    vertical-align: middle;
    text-align: left;
    white-space: nowrap;
    &:first-child {
        padding-left: 20px;
    }
    &:last-child {
        padding-right: 20px;
    }
    &[data-align='right'] {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }
    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        &,
        &:first-child,
        &:last-child {
            padding: 10px 12px;
        }
    }
    :root[data-densidade='compacta'] & {
        padding-block: ${({ theme }) => theme.table.compactPadding};
    }
`;
export const Table = styled.table`
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: ${({ theme }) => theme.fontSize.sm};
`;
export const Tr = styled.tr`
    --row-bg: ${({ theme }) => theme.colors.surface};
    transition: background-color ${({ theme }) => theme.motion.fast} ease;
    tbody &:is(:hover, :focus-within) {
        --row-bg: ${({ theme }) => theme.table.rowHover};
        background: var(--row-bg);
    }
    tbody &:is([aria-selected='true'], [data-checked='true']) {
        --row-bg: ${({ theme }) => theme.table.rowSelected};
        background: var(--row-bg);
    }
`;
export const Th = styled.th<{ $pin?: 'left' | 'right' }>`
    ${cell}
    position: sticky;
    top: 0;
    z-index: ${({ $pin }) => ($pin ? 3 : 2)};
    ${({ $pin }) =>
        $pin &&
        css`
            ${$pin}: 0;
        `}
    ${({ $pin }) =>
        $pin &&
        css`
            [data-scroll-${$pin}] & {
                box-shadow: ${$pin === 'left' ? '5px' : '-5px'} 0 8px -5px rgba(0, 0, 0, 0.24);
            }
        `}
    text-transform: uppercase;
    letter-spacing: 0.035em;
    border-block: 1px solid ${({ theme }) => theme.table.borderColor};
    background: ${({ theme }) => theme.table.headerBg};
    color: ${({ theme }) => theme.table.textMuted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
`;
export const SortButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: color ${({ theme }) => theme.motion.fast} ease;
    svg {
        opacity: 0.6;
    }
    &[data-sorted],
    &:hover {
        color: ${({ theme }) => theme.colors.text};
    }
    &[data-sorted] svg,
    &:hover svg {
        opacity: 1;
    }
    th[data-align='right'] & {
        flex-direction: row-reverse;
    }
`;
export const Td = styled.td<{ $pin?: 'left' | 'right'; $truncate?: boolean }>`
    ${cell}
    border-bottom: 1px solid ${({ theme }) => theme.table.borderColor};
    tr:last-child & {
        border-bottom: 0;
    }
    tr:is([aria-selected='true'], [data-checked='true']) &:first-child {
        box-shadow: inset 3px 0 ${({ theme }) => theme.colors.primary};
    }
    ${({ $pin }) =>
        $pin &&
        css`
            position: sticky;
            ${$pin}: 0;
            z-index: 1;
            background: var(--row-bg);
        `}
    ${({ $pin }) =>
        $pin &&
        css`
            [data-scroll-${$pin}] & {
                box-shadow: ${$pin === 'left' ? '5px' : '-5px'} 0 8px -5px rgba(0, 0, 0, 0.24);
            }
        `}
    ${({ $truncate }) =>
        $truncate &&
        css`
            max-width: 280px;
            overflow: hidden;
            text-overflow: ellipsis;
        `}
`;
export const EmptyCell = styled(Td)`
    text-align: center;
    color: ${({ theme }) => theme.table.textMuted};
    padding: 32px 16px;
`;

export const Paginacao = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
    padding: 12px 20px;
    border-top: 1px solid ${({ theme }) => theme.table.borderColor};
    color: ${({ theme }) => theme.table.textMuted};
    font-size: ${({ theme }) => theme.fontSize.xs};

    > div {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-left: auto;
        color: ${({ theme }) => theme.colors.text};
        font-weight: 600;
    }

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 30px;
        height: 30px;
        border: 1px solid ${({ theme }) => theme.table.borderColor};
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        cursor: pointer;

        &:hover:not(:disabled) {
            border-color: ${({ theme }) => theme.colors.borderStrong};
        }

        &:disabled {
            opacity: 0.4;
            cursor: not-allowed;
        }
    }
`;

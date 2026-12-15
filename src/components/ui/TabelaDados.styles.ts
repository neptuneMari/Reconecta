import styled from 'styled-components';

export const Scroll = styled.div`
    position: relative;
    overflow-x: auto;
`;

export const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
    font-size: ${({ theme }) => theme.fontSize.sm};

    th,
    td {
        padding: 12px 14px;
        text-align: left;
        white-space: nowrap;
    }

    th:first-child,
    td:first-child {
        padding-left: 20px;
    }

    th:last-child,
    td:last-child {
        padding-right: 20px;
    }

    th {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
        background: ${({ theme }) => theme.colors.background};
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
    }

    th > button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        cursor: pointer;

        svg {
            color: ${({ theme }) => theme.colors.muted};
            opacity: 0.6;
        }

        &[data-sorted] svg,
        &:hover svg {
            color: ${({ theme }) => theme.colors.text};
            opacity: 1;
        }
    }

    td {
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }

    tbody tr {
        transition: background 0.12s ease;
    }

    tbody tr:hover,
    tbody tr[aria-selected='true'] {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }

    tbody tr:last-child td {
        border-bottom: 0;
    }

    [data-align='right'] {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    th[data-align='right'] > button {
        flex-direction: row-reverse;
    }
`;

export const Paginacao = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
    padding: 12px 20px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.muted};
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
        border: 1px solid ${({ theme }) => theme.colors.border};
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

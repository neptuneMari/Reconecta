import styled from 'styled-components';

export const Scroll = styled.div`
    overflow-x: auto;
    margin: 0 -22px -22px;
`;

export const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
    font-size: ${({ theme }) => theme.fontSize.sm};

    th,
    td {
        padding: 11px 14px;
        text-align: left;
        white-space: nowrap;
    }

    th:first-child,
    td:first-child {
        padding-left: 22px;
    }

    th:last-child,
    td:last-child {
        padding-right: 22px;
    }

    th {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
        background: ${({ theme }) => theme.colors.surfaceMuted};
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
    }

    td {
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }

    tbody tr {
        transition: background 0.12s ease;
    }

    tbody tr:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }

    tbody tr:last-child td {
        border-bottom: 0;
    }

    [data-align='right'] {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }
`;

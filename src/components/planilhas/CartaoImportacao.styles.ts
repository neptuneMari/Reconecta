import styled from 'styled-components';

export const Dropzone = styled.label<{ $active: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 28px 16px;
    border: 2px dashed ${({ theme, $active }) => ($active ? theme.colors.excel : theme.colors.borderStrong)};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ $active }) => ($active ? 'light-dark(#EEF8F2, #14281C)' : 'light-dark(#FAFAFB, #1B1E25)')};
    text-align: center;
    cursor: pointer;
    transition:
        border-color 0.15s ease,
        background 0.15s ease;

    svg {
        color: ${({ theme }) => theme.colors.excel};
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.md};
    }

    span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    &:focus-within {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }
`;

export const Summary = styled.ul`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin: 16px 0;
    padding: 0;
    list-style: none;

    li {
        padding: 12px;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.background};
        text-align: center;
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 700;
    }

    span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: 1fr;
    }
`;

export const TableWrapper = styled.div`
    max-height: 260px;
    overflow: auto;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
`;

export const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
    font-size: ${({ theme }) => theme.fontSize.sm};

    th,
    td {
        padding: 10px 12px;
        text-align: left;
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
        white-space: nowrap;
    }

    th {
        position: sticky;
        top: 0;
        background: ${({ theme }) => theme.colors.background};
        font-weight: 700;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    tr:last-child td {
        border-bottom: 0;
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
`;

export const IconLine = styled.p`
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 8px;
`;

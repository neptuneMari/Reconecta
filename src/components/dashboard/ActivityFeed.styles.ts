import styled from 'styled-components';

export const SeeAllButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 4px;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }
`;

export const List = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Item = styled.li`
    & + & {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }
`;

export const Row = styled.button`
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 12px 4px;
    border: 0;
    background: transparent;
    text-align: left;
    cursor: pointer;

    &:hover strong {
        text-decoration: underline;
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
    }

    div > span {
        display: block;
        overflow: hidden;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    time {
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
        white-space: nowrap;
    }
`;

export const Empty = styled.p`
    margin: 0;
    color: ${({ theme }) => theme.colors.muted};
`;

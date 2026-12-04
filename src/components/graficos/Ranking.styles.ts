import styled from 'styled-components';

export const List = styled.ol`
    display: grid;
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Item = styled.li`
    display: grid;
    grid-template-columns: 18px 32px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
`;

export const Position = styled.span`
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    font-variant-numeric: tabular-nums;
`;

export const Line = styled.div`
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 5px;
    font-size: ${({ theme }) => theme.fontSize.sm};

    span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 600;
    }

    small {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-variant-numeric: tabular-nums;
    }

    strong {
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Track = styled.div`
    height: 6px;
    border-radius: ${({ theme }) => theme.radius.xs};
    background: ${({ theme }) => theme.chart.vazio};
`;

export const Fill = styled.div`
    height: 100%;
    min-width: 4px;
    border-radius: ${({ theme }) => theme.radius.xs};
`;

export const More = styled.p`
    margin: 12px 0 0;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
`;

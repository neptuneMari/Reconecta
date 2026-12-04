import styled from 'styled-components';

export const List = styled.ul`
    display: grid;
    gap: 16px;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Head = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
    font-size: ${({ theme }) => theme.fontSize.sm};

    svg {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.muted};
    }

    span {
        flex: 1;
    }

    strong {
        font-variant-numeric: tabular-nums;
    }

    small {
        min-width: 40px;
        text-align: right;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-variant-numeric: tabular-nums;
    }
`;

export const Track = styled.div`
    height: 10px;
    border-radius: ${({ theme }) => theme.radius.xs};
    background: ${({ theme }) => theme.chart.vazio};
    overflow: hidden;
`;

export const Fill = styled.div`
    height: 100%;
    min-width: 4px;
    border-radius: ${({ theme }) => theme.radius.xs};
    transition: width 0.5s ease;
`;

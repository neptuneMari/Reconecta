import styled from 'styled-components';

export const Grid = styled.ul`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
    margin: 0;
    padding: 0;
    list-style: none;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: 1fr;
    }
`;

export const Kpi = styled.li`
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`;

export const Top = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
`;

export const Icon = styled.span<{ $background: string; $color: string }>`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: ${({ $background }) => $background};
    color: ${({ $color }) => $color};
`;

export const Value = styled.strong`
    display: block;
    font-size: ${({ theme }) => theme.fontSize.xl};
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
`;

export const Label = styled.span`
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

export const Bottom = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
    min-height: 44px;
`;

export const Trend = styled.p<{ $up: boolean }>`
    display: flex;
    align-items: center;
    gap: 2px;
    margin: 0;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;
    color: ${({ theme, $up }) => ($up ? theme.colors.success : theme.colors.muted)};

    span {
        font-weight: 500;
        color: ${({ theme }) => theme.colors.muted};
        margin-left: 4px;
    }

    span:not(:only-child) {
        white-space: nowrap;
    }
`;

export const Spark = styled.div`
    flex: 1;
    max-width: 130px;
`;

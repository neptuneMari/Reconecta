import styled from 'styled-components';

export const Stages = styled.ol`
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Stage = styled.li`
    display: grid;
    grid-template-columns: 150px minmax(0, 1fr);
    column-gap: 16px;
    align-items: center;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: 92px minmax(0, 1fr);
    }
`;

export const Name = styled.div`
    grid-row: 2;

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Track = styled.div`
    grid-row: 2;
    display: flex;
    justify-content: center;
`;

export const Bar = styled.div<{ $width: number }>`
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${({ $width }) => Math.max($width, 8)}%;
    min-width: 48px;
    height: 38px;
    border-radius: ${({ theme }) => theme.radius.xs};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    transition: width 0.4s ease;
`;

export const Step = styled.div<{ $weak: boolean }>`
    grid-column: 2;
    grid-row: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 26px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: ${({ $weak, theme }) => ($weak ? theme.colors.warning : theme.colors.muted)};
`;

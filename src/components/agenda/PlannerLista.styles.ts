import styled from 'styled-components';

export const DayGroup = styled.section<{ $today: boolean; $late: boolean }>`
    display: grid;
    grid-template-columns: 180px minmax(0, 1fr);
    gap: 16px;
    padding: 16px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    &:first-child {
        padding-top: 0;
    }

    &:last-child {
        padding-bottom: 0;
        border-bottom: 0;
    }

    > header {
        display: grid;
        align-content: start;
        gap: 4px;
    }

    > header > button {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        text-align: left;
        cursor: pointer;
    }

    > header strong {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border-radius: ${({ theme }) => theme.radius.md};
        background: ${({ theme, $today, $late }) =>
            $today ? theme.colors.primary : $late ? theme.colors.primarySoft : theme.colors.ink};
        color: ${({ theme, $late, $today }) => ($late && !$today ? theme.colors.danger : theme.colors.inverse)};
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    > header span {
        display: grid;
        font-weight: 700;
    }

    > header small {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
    }
`;

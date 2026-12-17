import styled from 'styled-components';

export const Chip = styled.button<{ $active: boolean }>`
    min-height: 38px;
    padding: 6px 14px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;
`;

export const DateInputs = styled.div`
    display: flex;
    margin-top: 12px;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;

    label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    input {
        min-height: 38px;
        padding: 6px 10px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        max-width: 100%;
        font: inherit;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

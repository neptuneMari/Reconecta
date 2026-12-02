import styled from 'styled-components';

export const Filters = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const SelectFilters = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 10px 28px;

    > div > span {
        width: auto;
    }
`;

export const SortSelect = styled.select`
    min-height: 34px;
    padding: 6px 34px 6px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
`;

export const FilterGroup = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;

    > span {
        width: 72px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Chip = styled.button<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    min-height: 34px;
    padding: 4px 6px 4px 12px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.ink : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.ink : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;

    &:hover {
        border-color: ${({ theme }) => theme.colors.ink};
    }

    transition:
        background 0.12s ease,
        border-color 0.12s ease;

    small {
        min-width: 22px;
        margin-left: 8px;
        padding: 1px 7px;
        border-radius: ${({ theme }) => theme.radius.pill};
        background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.18)' : 'rgba(16, 17, 20, 0.06)')};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        text-align: center;
    }
`;

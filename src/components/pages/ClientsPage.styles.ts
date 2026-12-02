import styled from 'styled-components';

export const Layout = styled.div<{ $hasDetail: boolean }>`
    display: grid;
    grid-template-columns: ${({ $hasDetail }) => ($hasDetail ? 'minmax(0, 1fr) 420px' : 'minmax(0, 1fr)')};
    align-items: start;
    gap: 24px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);

        & > :first-child {
            display: ${({ $hasDetail }) => ($hasDetail ? 'none' : 'block')};
        }
    }
`;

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
    border-radius: 999px;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: 0.85rem;
    font-weight: 600;
`;

export const BulkBar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 12px 0;
    padding: 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};

    > strong {
        margin-right: auto;
        font-size: 0.88rem;
    }

    > small {
        flex: 1 0 100%;
        color: ${({ theme }) => theme.colors.muted};
        font-size: 0.78rem;
    }

    button {
        min-height: 36px;
        padding: 6px 10px;
        font-size: 0.82rem;
    }
`;

export const SelectControl = styled.select`
    min-height: 36px;
    max-width: 220px;
    padding: 6px 28px 6px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: 0.82rem;
`;

export const Summary = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 16px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export const SummaryItem = styled.div`
    display: flex;
    flex-direction: column;
    min-height: 64px;
    justify-content: center;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};

    strong {
        font-size: 1.15rem;
        line-height: 1.1;
    }

    span {
        margin-top: 4px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: 0.75rem;
        white-space: nowrap;
    }
`;

export const FilterGroup = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;

    > span {
        width: 72px;
        font-size: 0.72rem;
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
    border-radius: 999px;
    background: ${({ theme, $active }) => ($active ? theme.colors.ink : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? '#fff' : theme.colors.text)};
    font-size: 0.85rem;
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
        border-radius: 999px;
        background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.18)' : 'rgba(16, 17, 20, 0.06)')};
        font-size: 0.75rem;
        font-weight: 700;
        text-align: center;
    }
`;

export const SearchInfo = styled.p`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 8px 0;
    color: ${({ theme }) => theme.colors.muted};

    button {
        min-height: 32px;
        padding: 4px 10px;
    }
`;

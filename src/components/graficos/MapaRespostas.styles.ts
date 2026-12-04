import styled from 'styled-components';

export const Highlights = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 18px;
`;

export const Highlight = styled.p`
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 160px;
    margin: 0;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};

    svg {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.primary};
    }

    strong {
        display: block;
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.md};
    }
`;

export const Grid = styled.div<{ $colunas: number }>`
    display: grid;
    grid-template-columns: 34px repeat(${({ $colunas }) => $colunas}, minmax(0, 1fr));
    gap: 3px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
`;

export const DayLabel = styled.span`
    align-self: center;
`;

export const HourLabel = styled.span`
    text-align: center;
    font-variant-numeric: tabular-nums;
`;

export const Row = styled.div`
    display: contents;
`;

export const Cell = styled.span<{ $active: boolean }>`
    height: 26px;
    border-radius: ${({ theme }) => theme.radius.xs};
    outline: ${({ $active, theme }) => ($active ? `2px solid ${theme.colors.ink}` : 'none')};
    outline-offset: 1px;
`;

export const Footer = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: 12px;
    min-height: 20px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};

    strong {
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Scale = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 3px;

    i {
        width: 14px;
        height: 10px;
        border-radius: 2px;
    }
`;

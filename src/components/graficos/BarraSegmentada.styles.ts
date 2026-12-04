import styled, { css } from 'styled-components';

const dimmed = css<{ $dimmed: boolean }>`
    opacity: ${({ $dimmed }) => ($dimmed ? 0.3 : 1)};
    transition: opacity 0.15s ease;
`;

export const Figure = styled.figure`
    margin: 0;
`;

export const Total = styled.p`
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin: 0 0 14px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};

    strong {
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.02em;
        line-height: 1;
    }
`;

export const Bar = styled.div`
    display: flex;
    gap: 2px;
    height: 16px;
    margin-bottom: 18px;
`;

export const Piece = styled.span<{ $dimmed: boolean }>`
    min-width: 6px;
    border-radius: ${({ theme }) => theme.radius.xs};
    cursor: default;
    ${dimmed}
`;

export const Legend = styled.ul`
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Row = styled.li<{ $dimmed: boolean }>`
    display: grid;
    grid-template-columns: 12px 18px 1fr auto 52px;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: ${({ theme }) => theme.radius.sm};
    font-size: ${({ theme }) => theme.fontSize.sm};
    ${dimmed}

    &:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }

    > svg {
        color: ${({ theme }) => theme.colors.muted};
    }

    strong {
        font-variant-numeric: tabular-nums;
    }

    small {
        text-align: right;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-variant-numeric: tabular-nums;
    }
`;

export const Swatch = styled.span<{ $color: string }>`
    width: 12px;
    height: 12px;
    border-radius: 3px;
    background: ${({ $color }) => $color};
`;

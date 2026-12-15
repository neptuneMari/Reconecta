import styled from 'styled-components';

export const Meter = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    width: 100%;

    i {
        position: relative;
        width: 56px;
        height: 6px;
        border-radius: ${({ theme }) => theme.radius.xs};
        background: ${({ theme }) => theme.chart.vazio};
        overflow: hidden;
    }

    b {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: ${({ theme }) => theme.radius.xs};
        background: ${({ theme }) => theme.chart.respostas};
    }

    strong {
        min-width: 38px;
        font-variant-numeric: tabular-nums;
    }
`;

export const Chip = styled.span<{ $background: string; $color: string }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ $background }) => $background};
    color: ${({ $color }) => $color};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
`;

export const Person = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 10px;
`;

export const LinkButton = styled.button`
    padding: 0;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
`;

export const Variacao = styled.span<{ $tone: 'melhor' | 'pior' | 'igual' }>`
    display: inline-block;
    padding: 2px 10px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $tone }) =>
        $tone === 'melhor'
            ? theme.colors.successBg
            : $tone === 'pior'
              ? theme.colors.primarySoft
              : theme.colors.surfaceMuted};
    color: ${({ theme, $tone }) =>
        $tone === 'melhor'
            ? theme.colors.success
            : $tone === 'pior'
              ? theme.colors.primaryHover
              : theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    font-variant-numeric: tabular-nums;
`;

import styled from 'styled-components';
import { moverSpotlight, spotlight } from '../ui/spotlight';

export const Grid = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Kpi = styled.li.attrs({ onPointerMove: moverSpotlight })<{ $clickable: boolean }>`
    ${spotlight}
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    padding: 14px 16px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    transition: border-color 0.15s ease;

    &:hover {
        border-color: ${({ theme, $clickable }) => ($clickable ? theme.colors.borderStrong : theme.colors.border)};
    }
`;

export const Top = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
`;

export const Icon = styled.span<{ $background: string; $color: string }>`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ $background }) => $background};
    color: ${({ $color }) => $color};
`;

export const Value = styled.strong`
    display: block;
    font-size: 1.75rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.1;
`;

export const Label = styled.span`
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
`;

export const Bottom = styled.div`
    display: flex;
    align-items: flex-end;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
    min-height: 44px;
    margin-top: auto;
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
    flex: 1 0 64px;
    max-width: 130px;
`;

export const Abrir = styled.button`
    position: absolute;
    inset: 0;
    z-index: 1;
    padding: 0;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.md};
    background: transparent;
    cursor: pointer;

    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }
`;

import styled from 'styled-components';
import { Card } from '../ui/Card.styles';
export const Metrics = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    @media (max-width: 1100px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    @media (max-width: 420px) {
        grid-template-columns: minmax(0, 1fr);
    }
`;
export const Metric = styled(Card)`
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    color: inherit;
    font: inherit;
    padding: 16px;
    min-width: 0;
    &:is(button) {
        cursor: pointer;
    }
    small {
        display: block;
        color: ${({ theme }) => theme.colors.muted};
        font-size: 12px;
    }
    strong {
        display: block;
        font-size: 26px;
        font-variant-numeric: tabular-nums;
        line-height: 1.3;
    }
`;
export const Tile = styled.span<{ $color: string }>`
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    flex: none;
    border-radius: 12px;
    background: ${({ $color }) => $color}20;
    color: ${({ $color }) => $color};
`;
export const Limit = styled(Card)`
    display: grid;
    gap: 10px;
    padding: 16px;
    > div {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;
export const Track = styled.progress<{ $reached: boolean }>`
    width: 100%;
    height: 8px;
    appearance: none;
    border: 0;
    border-radius: 8px;
    overflow: hidden;
    background: ${({ theme }) => theme.colors.surfaceMuted};
    accent-color: ${({ theme, $reached }) => ($reached ? theme.colors.danger : theme.colors.success)};
    &::-webkit-progress-bar {
        background: ${({ theme }) => theme.colors.border};
    }
    &::-webkit-progress-value {
        background: ${({ theme, $reached }) => ($reached ? theme.colors.danger : theme.colors.success)};
    }
    &::-moz-progress-bar {
        background: ${({ theme, $reached }) => ($reached ? theme.colors.danger : theme.colors.success)};
    }
`;

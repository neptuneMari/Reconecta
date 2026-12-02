import styled from 'styled-components';
import { Card } from '../ui/Card';

export const Toolbar = styled(Card)`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    margin-bottom: 24px;

    > svg {
        color: ${({ theme }) => theme.colors.primary};
    }
`;

export const Chip = styled.button<{ $active: boolean }>`
    min-height: 38px;
    padding: 6px 14px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: 999px;
    background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? '#fff' : theme.colors.text)};
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
`;

export const DateInputs = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;

    label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.85rem;
        color: ${({ theme }) => theme.colors.muted};
    }

    input {
        min-height: 38px;
        padding: 6px 10px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        font: inherit;
        font-size: 0.875rem;
    }
`;

export const ExportOptions = styled.details`
    position: relative;
    color: ${({ theme }) => theme.colors.text};
    font-size: 0.82rem;

    summary {
        min-height: 38px;
        display: flex;
        align-items: center;
        padding: 6px 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        font-weight: 600;
        cursor: pointer;
    }

    > div {
        position: absolute;
        z-index: 3;
        top: calc(100% + 6px);
        right: 0;
        display: grid;
        min-width: 220px;
        gap: 8px;
        padding: 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        box-shadow: ${({ theme }) => theme.shadow};
    }

    label {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    input {
        accent-color: ${({ theme }) => theme.colors.primary};
    }
`;

export const KpiGrid = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin: 0 0 24px;
    padding: 0;
    list-style: none;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export type KpiTone = 'dark' | 'red' | 'green' | 'amber';

const KPI_TONES: Record<KpiTone, { background: string; color: string; accent: string }> = {
    dark: { background: '#101114', color: '#fff', accent: '#101114' },
    red: { background: '#FDECEC', color: '#D7141A', accent: '#D7141A' },
    green: { background: '#E3F5EA', color: '#1B6E3C', accent: '#1B6E3C' },
    amber: { background: '#FFF4D6', color: '#8A5A00', accent: '#E0A100' },
};

export const Kpi = styled.li<{ $tone: KpiTone }>`
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    overflow: hidden;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};

    &::before {
        content: '';
        position: absolute;
        inset: 0 auto 0 0;
        width: 4px;
        background: ${({ $tone }) => KPI_TONES[$tone].accent};
    }

    i {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: ${({ $tone }) => KPI_TONES[$tone].background};
        color: ${({ $tone }) => KPI_TONES[$tone].color};
    }

    strong {
        display: block;
        font-size: 1.75rem;
        font-weight: 800;
        line-height: 1.1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
    }

    span {
        display: block;
        font-size: 0.85rem;
        color: ${({ theme }) => theme.colors.muted};
    }

    small {
        display: block;
        margin-top: 2px;
        font-size: 0.75rem;
        font-weight: 700;
        color: ${({ $tone }) => KPI_TONES[$tone].color};
    }
`;

export const Grid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Wide = styled.div`
    grid-column: 1 / -1;
    min-width: 0;
`;

export const Scroll = styled.div`
    overflow-x: auto;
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

export const Empty = styled.p`
    margin: 0;
    color: ${({ theme }) => theme.colors.muted};
`;

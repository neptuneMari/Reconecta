import styled from 'styled-components';

import { theme } from '../../styles/theme';

export const KpiGrid = styled.ul`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    margin: 0 0 24px;
    padding: 0;
    list-style: none;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export type KpiTone = 'dark' | 'red' | 'green' | 'amber' | 'blue' | 'purple';

const KPI_TONES: Record<KpiTone, { background: string; color: string; accent: string }> = {
    blue: {
        background: 'light-dark(#DBEAFE, #172D4D)',
        color: 'light-dark(#1D4ED8, #93C5FD)',
        accent: '#3B82F6',
    },
    purple: {
        background: 'light-dark(#EDE9FE, #30234D)',
        color: 'light-dark(#6D28D9, #C4B5FD)',
        accent: '#8B5CF6',
    },
    dark: { background: theme.colors.ink, color: theme.colors.inverse, accent: theme.colors.ink },
    red: { background: theme.colors.primarySoft, color: theme.colors.primary, accent: theme.colors.primary },
    green: { background: theme.colors.successBg, color: theme.colors.success, accent: theme.colors.success },
    amber: { background: theme.colors.warningBg, color: theme.colors.warning, accent: '#E0A100' },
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

    min-width: 0;
    @media (max-width: 480px) {
        flex-direction: column;
        align-items: flex-start;
        padding: 12px;
        gap: 8px;
    }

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
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ $tone }) => KPI_TONES[$tone].background};
        color: ${({ $tone }) => KPI_TONES[$tone].color};
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
    }

    span {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    small {
        display: block;
        margin-top: 2px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        color: ${({ theme, $tone }) => ($tone === 'dark' ? theme.colors.text : KPI_TONES[$tone].color)};
    }
`;

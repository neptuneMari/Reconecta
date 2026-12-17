import styled from 'styled-components';
import { Card } from '../ui/Card';

export const Toolbar = styled(Card)`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    margin-bottom: 24px;

    > div:first-child > [role='dialog'] {
        left: 0;
        right: auto;
    }

    > svg {
        color: ${({ theme }) => theme.colors.primary};
    }
`;

export const Grid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: ${({ theme }) => theme.layout.sectionGap};

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Wide = styled.div`
    grid-column: 1 / -1;
    min-width: 0;
`;

export const Stack = styled.div`
    display: grid;
    align-content: start;
    gap: ${({ theme }) => theme.layout.sectionGap};
    min-width: 0;
`;

export const PeriodoImpresso = styled.p`
    display: none;

    @media print {
        display: block;
        margin: 0 0 16px;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

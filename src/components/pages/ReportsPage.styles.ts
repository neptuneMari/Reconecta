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

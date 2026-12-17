import styled from 'styled-components';
export const BentoGrid = styled.div<{ $personalizado?: boolean }>`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    align-items: stretch;
    > * {
        min-width: 0;
    }
    ${({ $personalizado }) => ($personalizado ? `> [data-wide="yes"] {grid-column:span 2;} > [data-wide="full"] {grid-column:1 / -1;}` : `> :nth-child(1), > :nth-child(3) {grid-column:span 2;}`)}
    @media(max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
        > * {
            grid-column: auto !important;
        }
    }
`;

import styled from 'styled-components';

export const Page = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

export const Row = styled.div<{ $sideFirstOnMobile?: boolean }>`
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    align-items: ${({ $sideFirstOnMobile }) => ($sideFirstOnMobile ? 'start' : 'stretch')};
    gap: 16px;

    > * {
        min-width: 0;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);

        > :last-child {
            order: ${({ $sideFirstOnMobile }) => ($sideFirstOnMobile ? -1 : 0)};
        }
    }
`;

export const Column = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

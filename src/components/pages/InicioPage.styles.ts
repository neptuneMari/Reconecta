import styled from 'styled-components';

export const Page = styled.div`
    display: flex;
    flex-direction: column;
    gap: 24px;
`;

export const Row = styled.div<{ $sideFirstOnMobile?: boolean }>`
    display: grid;
    grid-template-columns: minmax(0, 1fr) 380px;
    align-items: ${({ $sideFirstOnMobile }) => ($sideFirstOnMobile ? 'start' : 'stretch')};
    gap: 24px;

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
    gap: 24px;
`;

import styled from 'styled-components';

export const Layout = styled.div<{ $hasDetail: boolean }>`
    display: grid;
    grid-template-columns: ${({ $hasDetail }) => ($hasDetail ? 'minmax(0, 1fr) 420px' : 'minmax(0, 1fr)')};
    align-items: start;
    gap: 24px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);

        & > :first-child {
            display: ${({ $hasDetail }) => ($hasDetail ? 'none' : 'block')};
        }
    }
`;

export const SearchInfo = styled.p`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 8px 0;
    color: ${({ theme }) => theme.colors.muted};

    button {
        min-height: 32px;
        padding: 4px 10px;
    }
`;

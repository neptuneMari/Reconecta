import styled from 'styled-components';

export const Grid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(300px, 1fr);
    align-items: start;
    gap: ${({ theme }) => theme.layout.sectionGap};

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Column = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.layout.sectionGap};
    min-width: 0;
`;

export const Text = styled.p`
    margin: 0 0 14px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

export const Buttons = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

export const Scroll = styled.div`
    overflow-x: auto;
`;

export const Empty = styled.p`
    margin: 0;
    color: ${({ theme }) => theme.colors.muted};
`;

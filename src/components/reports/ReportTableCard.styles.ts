import styled from 'styled-components';

export const Scroll = styled.div`
    overflow-x: auto;
`;

export const Empty = styled.p`
    margin: 0;
    color: ${({ theme }) => theme.colors.muted};
`;

import styled from 'styled-components';

export const Sangria = styled.div`
    margin: 0 -22px -22px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        margin: 0 -16px -16px;
    }
`;

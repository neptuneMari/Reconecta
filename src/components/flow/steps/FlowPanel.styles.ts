import styled from 'styled-components';

export const Title = styled.h3`
    margin: 0 0 6px;
    font-size: ${({ theme }) => theme.fontSize.lg};
    font-weight: 700;

    &:focus {
        outline: none;
    }
`;

export const Description = styled.div`
    margin: 0 0 18px;
    color: ${({ theme }) => theme.colors.muted};
`;

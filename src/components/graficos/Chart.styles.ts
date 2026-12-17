import styled from 'styled-components';

export const Container = styled.div`
    width: 100%;
`;

export const Failure = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 16px;
    text-align: center;
    color: ${({ theme }) => theme.colors.muted};
    p {
        margin: 0;
    }
`;

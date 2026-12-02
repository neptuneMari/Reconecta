import styled from 'styled-components';

export const Text = styled.p`
    margin: 0 0 16px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 0.95rem;
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

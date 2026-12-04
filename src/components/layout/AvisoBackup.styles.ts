import styled from 'styled-components';

export const Banner = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    padding: 14px 18px;
    border: 1px solid ${({ theme }) => theme.colors.warning};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.warningBg};

    > svg {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.warning};
    }

    p {
        flex: 1;
        min-width: 220px;
        margin: 0;
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

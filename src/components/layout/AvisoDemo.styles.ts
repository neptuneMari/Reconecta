import styled from 'styled-components';

export const Bar = styled.aside`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
    margin-bottom: 20px;
    padding: 10px 14px;
    border: 1px solid ${({ theme }) => theme.colors.warning};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.warningBg};

    > svg {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.warning};
    }

    p {
        flex: 1;
        min-width: 220px;
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

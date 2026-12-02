import styled from 'styled-components';

export const Screen = styled.main`
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: 24px;
    background: ${({ theme }) => theme.colors.background};
`;

export const Box = styled.div`
    max-width: 480px;
    padding: 32px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};
    text-align: center;

    > svg {
        color: ${({ theme }) => theme.colors.danger};
    }

    h1 {
        margin: 12px 0 8px;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    p {
        margin: 0 0 24px;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
`;

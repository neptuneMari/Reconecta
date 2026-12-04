import styled from 'styled-components';

export const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(16, 17, 20, 0.45);
`;

export const Panel = styled.form`
    width: 100%;
    max-width: 440px;
    padding: 28px;
    background: ${({ theme }) => theme.colors.surface};
    border-radius: ${({ theme }) => theme.radius.md};
    box-shadow: ${({ theme }) => theme.shadowHover};

    h2 {
        margin: 0 0 8px;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    p {
        margin: 0 0 20px;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

import styled from 'styled-components';

export const Fundo = styled.main`
    display: grid;
    min-height: 100vh;
    place-items: center;
    padding: 24px;
    background: ${({ theme }) => theme.colors.background};
`;

export const Caixa = styled.form`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: min(400px, 100%);
    padding: 32px 28px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 16px;
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};

    h1 {
        margin: 0;
        font-size: 1.4rem;
    }

    p {
        margin: 0;
        color: ${({ theme }) => theme.colors.muted};
    }

    > button {
        justify-content: center;
    }

    [role='alert'] button {
        margin-top: 12px;
    }
`;

export const Marca = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: ${({ theme }) => theme.colors.primary};
    color: #fff;
`;

export const Esqueci = styled.button`
    align-self: center;
    padding: 4px;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.muted};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-decoration: underline;
    cursor: pointer;
`;

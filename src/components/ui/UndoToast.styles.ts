import styled, { keyframes } from 'styled-components';

const entrar = keyframes`from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; }`;

export const Toast = styled.div`
    position: fixed;
    left: 50%;
    bottom: 24px;
    z-index: 50;
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: calc(100vw - 32px);
    padding: 10px 10px 10px 18px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    border: 1px solid ${({ theme }) => theme.colors.border};
    animation: ${entrar} 200ms ease-out;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
    transform: translateX(-50%);

    p {
        margin: 0;
    }
`;

export const Close = styled.button`
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: ${({ theme }) => theme.colors.muted};
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
`;

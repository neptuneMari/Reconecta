import styled, { keyframes } from 'styled-components';

const entrar = keyframes`
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
`;

const aparecer = keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
`;

export const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 49;
    background: rgba(16, 17, 20, 0.4);
    animation: ${aparecer} 0.18s ease-out;
`;

export const Painel = styled.div`
    position: fixed;
    inset: 0 0 0 auto;
    z-index: 50;
    width: min(460px, 100vw);
    padding: 16px;
    overflow-y: auto;
    overscroll-behavior: contain;
    background: ${({ theme }) => theme.colors.background};
    box-shadow: -8px 0 24px rgba(16, 17, 20, 0.18);
    animation: ${entrar} 0.2s ease-out;

    &:focus {
        outline: none;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 8px;
    }
`;

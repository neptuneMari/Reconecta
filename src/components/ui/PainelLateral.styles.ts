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
    backdrop-filter: blur(4px);
    animation: ${aparecer} ${({ theme }) => theme.motion.normal} ease-out;
`;

export const Painel = styled.div`
    position: fixed;
    inset: 0 0 0 auto;
    z-index: 50;
    width: min(460px, 100vw);
    padding: 20px;
    overflow-y: auto;
    scrollbar-gutter: stable;
    overscroll-behavior: contain;
    background: ${({ theme }) => theme.colors.background};
    border-left: 1px solid ${({ theme }) => theme.colors.border};
    box-shadow: ${({ theme }) => theme.elevation.overlay};
    animation: ${entrar} ${({ theme }) => theme.motion.drawer} ${({ theme }) => theme.motion.ease};

    &:focus {
        outline: none;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 12px;
    }
`;

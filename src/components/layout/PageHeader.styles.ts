import styled from 'styled-components';

export const Header = styled.header`
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 12px 0 24px;

    h1 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 800;
        line-height: 1.2;
        letter-spacing: -0.02em;
    }

    p {
        margin: 2px 0 0;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.md};
    }
`;

export const Tile = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 52px;
    height: 52px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, #8f0d11);
    color: ${({ theme }) => theme.colors.inverse};
    box-shadow: 0 8px 20px rgba(215, 20, 26, 0.25);

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        display: none;
    }
`;

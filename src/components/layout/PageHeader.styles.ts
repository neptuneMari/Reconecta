import styled from 'styled-components';

export const Header = styled.header`
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 12px 0 24px;

    h1 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 700;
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
    width: 44px;
    height: 44px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        display: none;
    }
`;

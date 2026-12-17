import styled from 'styled-components';

export const Header = styled.header`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px 16px;
    margin: 20px 0 16px;

    > div:nth-child(2) {
        flex: 1;
        min-width: min(200px, 100%);
    }

    h1 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.15;
        letter-spacing: -0.025em;
    }

    p {
        margin: 4px 0 0;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.md};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        margin: 12px 0 18px;

        h1 {
            font-size: 1.45rem;
        }

        p {
            font-size: ${({ theme }) => theme.fontSize.sm};
        }
    }
`;

export const Tile = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        width: 46px;
        height: 46px;
        border-radius: 13px;
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        width: 100%;

        > * {
            flex: 1;
        }
    }
`;

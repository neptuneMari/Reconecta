import styled from 'styled-components';

export const Card = styled.section`
    position: relative;
    overflow: hidden;
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    box-shadow: ${({ theme }) => theme.shadow};

    &::before {
        content: '';
        position: absolute;
        top: 24px;
        left: 0;
        width: 4px;
        height: 48px;
        border-radius: 0 4px 4px 0;
        background: ${({ theme }) => theme.colors.primary};
    }
`;

export const Header = styled.header`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 24px 32px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 20px;
    }
`;

export const Heading = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
        font-weight: 800;
    }

    p {
        margin: 2px 0 0;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Body = styled.div`
    padding: 28px 32px 32px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 20px;
    }
`;

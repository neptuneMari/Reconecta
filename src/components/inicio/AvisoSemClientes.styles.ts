import styled from 'styled-components';

export const Banner = styled.section`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 28px 32px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-left: 4px solid ${({ theme }) => theme.colors.primary};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 22px 20px;
    }
`;

export const Content = styled.div`
    max-width: 620px;

    h1 {
        margin: 0 0 6px;
        font-size: ${({ theme }) => theme.fontSize.lg};
        font-weight: 700;
    }

    p {
        margin: 0;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
`;

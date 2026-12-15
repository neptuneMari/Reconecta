import styled from 'styled-components';

export const Card = styled.section`
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 14px;
    box-shadow: ${({ theme }) => theme.shadow};
    padding: 22px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 16px;
    }
`;

export const Header = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.md};
        font-weight: 700;
        white-space: nowrap;
    }

    p {
        margin: 2px 0 0;
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Action = styled.div`
    margin-left: auto;
`;

export const IconTile = styled.span<{ $tone?: 'red' | 'green' | 'dark' | 'soft' }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $tone }) => ($tone === 'green' ? theme.colors.excel : theme.colors.background)};
    color: ${({ theme, $tone }) => ($tone === 'green' ? theme.colors.inverse : theme.colors.text)};
`;

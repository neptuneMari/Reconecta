import styled from 'styled-components';

export const Wrapper = styled.div`
    position: relative;
`;

export const BellButton = styled.button`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;

    &:hover {
        border-color: ${({ theme }) => theme.colors.text};
    }
`;

export const Count = styled.span`
    position: absolute;
    top: -2px;
    right: -2px;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border: 2px solid ${({ theme }) => theme.colors.background};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    line-height: 16px;
`;

export const Panel = styled.div`
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    z-index: 20;
    width: min(360px, calc(100vw - 32px));
    padding: 8px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: 0 16px 40px rgba(16, 17, 20, 0.16);

    h2 {
        margin: 8px 10px 6px;
        font-size: ${({ theme }) => theme.fontSize.md};
    }
`;

export const Item = styled.button`
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: transparent;
    text-align: left;
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.background};
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    svg {
        flex-shrink: 0;
        margin-left: auto;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Empty = styled.p`
    margin: 0;
    padding: 10px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

import styled from 'styled-components';

export const Wrapper = styled.div`
    position: relative;
    display: inline-flex;
`;

export const MenuButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border: 1px solid transparent;
    border-radius: 9px;
    background: transparent;
    color: ${({ theme }) => theme.colors.muted};
    cursor: pointer;

    &:hover,
    &[aria-expanded='true'] {
        border-color: ${({ theme }) => theme.colors.border};
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Menu = styled.div`
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    z-index: 15;
    display: flex;
    flex-direction: column;
    min-width: 190px;
    padding: 4px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: 0 12px 28px rgba(16, 17, 20, 0.14);
`;

export const MenuItem = styled.button<{ $danger?: boolean }>`
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 38px;
    padding: 8px 10px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: transparent;
    color: ${({ theme, $danger }) => ($danger ? theme.colors.danger : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-align: left;
    cursor: pointer;

    &:hover:not(:disabled),
    &:focus-visible {
        outline: none;
        background: ${({ theme, $danger }) => ($danger ? theme.colors.primarySoft : theme.colors.background)};
    }

    &:disabled {
        color: ${({ theme }) => theme.colors.muted};
        cursor: not-allowed;
    }

    svg {
        flex-shrink: 0;
    }
`;

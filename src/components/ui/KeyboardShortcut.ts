import styled from 'styled-components';

export const KeyboardShortcut = styled.kbd`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    padding: 1px 5px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    border-bottom-width: 2px;
    border-radius: 5px;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.muted};
    font-weight: 500;
    line-height: 1.5;
    font-family: inherit;
    font-size: 11px;
    white-space: nowrap;
`;

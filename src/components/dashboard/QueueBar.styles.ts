import styled from 'styled-components';

export const Bar = styled.div<{ $finished?: boolean }>`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $finished }) => ($finished ? theme.colors.successBg : theme.colors.ink)};
    color: ${({ theme, $finished }) => ($finished ? theme.colors.text : theme.colors.inverse)};

    > svg {
        flex-shrink: 0;
        color: ${({ theme, $finished }) => ($finished ? theme.colors.success : theme.colors.primary)};
    }

    p {
        flex: 1;
        min-width: 200px;
        margin: 0;
    }

    small {
        display: block;
        opacity: 0.75;
    }
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

export const Progress = styled.div`
    flex: 0 0 100%;
    height: 5px;
    overflow: hidden;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: rgba(255, 255, 255, 0.18);

    span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: ${({ theme }) => theme.colors.primary};
        transition: width 0.2s ease;
    }
`;

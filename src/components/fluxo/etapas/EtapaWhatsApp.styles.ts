import styled from 'styled-components';

export const Chat = styled.div`
    padding: 18px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: light-dark(#efeae2, #0b141a);
`;

export const Bubble = styled.blockquote`
    position: relative;
    max-width: 520px;
    margin: 0 0 0 auto;
    padding: 12px 14px;
    border-radius: 12px 0 12px 12px;
    background: light-dark(#d9fdd3, #005c4b);
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.08);
    white-space: pre-wrap;
    font-size: ${({ theme }) => theme.fontSize.md};
`;

export const NoWrap = styled.span`
    white-space: nowrap;
`;

export const PreviewActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
`;

export const Kbd = styled.kbd`
    margin-left: 4px;
    padding: 1px 6px;
    border: 1px solid currentColor;
    border-radius: 4px;
    font-family: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    opacity: 0.7;
`;

export const SectionLabel = styled.h3`
    margin: 16px 0 8px;
    font-size: ${({ theme }) => theme.fontSize.md};
`;

export const Shortcuts = styled.p`
    margin: 12px 0 0;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

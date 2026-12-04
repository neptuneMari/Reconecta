import styled from 'styled-components';

export const Options = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    border: 0;
`;

export const Option = styled.label<{ $active: boolean }>`
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 16px;
    border: 1.5px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.surface)};
    cursor: pointer;

    input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }

    &:has(input:focus-visible) {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.md};
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Sample = styled.blockquote`
    margin: 0;
    padding: 14px 16px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.whatsappSoft};
    white-space: pre-line;
    font-size: ${({ theme }) => theme.fontSize.sm};
`;

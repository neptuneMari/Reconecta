import styled from 'styled-components';

export const Options = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin: 0 0 22px;
    padding: 0;
    border: 0;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Option = styled.label<{ $checked: boolean }>`
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px 16px;
    border: 1.5px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $checked }) => ($checked ? theme.colors.primarySoft : theme.colors.surface)};
    cursor: pointer;
    transition: border-color 0.15s ease;

    &:hover {
        border-color: ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.borderStrong)};
    }

    &:focus-within {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }

    input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }

    strong {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: ${({ theme }) => theme.fontSize.md};
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
        line-height: 1.4;
    }
`;

export const Fields = styled.div`
    display: flex;
    flex-direction: column;
    gap: 18px;
`;

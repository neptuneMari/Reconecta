import styled from 'styled-components';

export const Box = styled.section`
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: auto;
    padding: 26px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.text};

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
        font-weight: 700;
        line-height: 1.25;
    }

    > svg {
        color: ${({ theme }) => theme.colors.primary};
    }
`;

export const Numbers = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 12px;
    margin: 0;

    button {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 12px;
        border: 1px solid transparent;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surfaceMuted};
        color: inherit;
        text-align: left;
        cursor: pointer;
        transition: background 0.15s ease;

        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.colors.surfaceMuted};
            border-color: ${({ theme }) => theme.colors.border};
        }

        &:disabled {
            cursor: default;
        }

        &:focus-visible {
            outline-color: ${({ theme }) => theme.colors.primary};
        }
    }

    span {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }

    strong {
        margin-top: 2px;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 700;
    }
`;

export const Ctas = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: auto;
`;

export const Cta = styled.button<{ $outline?: boolean }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 46px;
    padding: 10px 20px;
    border: ${({ $outline }) => ($outline ? '1.5px solid currentColor' : '0')};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $outline }) => ($outline ? 'transparent' : theme.colors.primary)};
    color: ${({ theme, $outline }) => ($outline ? theme.colors.text : theme.colors.inverse)};
    font-weight: 700;
    cursor: pointer;

    &:hover {
        background: ${({ theme, $outline }) =>
            $outline ? 'rgba(255, 255, 255, 0.1)' : theme.colors.primaryHover};
    }

    &:focus-visible {
        outline-color: ${({ theme, $outline }) => ($outline ? theme.colors.text : theme.colors.inverse)};
    }
`;

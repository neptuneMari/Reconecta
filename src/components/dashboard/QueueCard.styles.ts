import styled from 'styled-components';

export const Box = styled.section`
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
    padding: 26px;
    border-radius: ${({ theme }) => theme.radius.md};
    background:
        radial-gradient(circle at 110% 110%, rgba(215, 20, 26, 0.9) 0, rgba(215, 20, 26, 0) 45%),
        ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.inverse};

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
        font-weight: 800;
        line-height: 1.25;
    }

    > svg {
        color: ${({ theme }) => theme.colors.primary};
    }
`;

export const Numbers = styled.dl`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 0;

    div {
        padding: 12px;
        border-radius: ${({ theme }) => theme.radius.sm};
        background: rgba(255, 255, 255, 0.07);
    }

    dt {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: rgba(255, 255, 255, 0.7);
    }

    dd {
        margin: 2px 0 0;
        font-size: ${({ theme }) => theme.fontSize.xl};
        font-weight: 800;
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
    border: ${({ $outline }) => ($outline ? '1.5px solid rgba(255, 255, 255, 0.6)' : '0')};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $outline }) => ($outline ? 'transparent' : theme.colors.primary)};
    color: ${({ theme }) => theme.colors.inverse};
    font-weight: 700;
    cursor: pointer;

    &:hover {
        background: ${({ theme, $outline }) =>
            $outline ? 'rgba(255, 255, 255, 0.1)' : theme.colors.primaryHover};
    }

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }
`;

export const Link = styled.button`
    padding: 0;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.85);
    font-size: ${({ theme }) => theme.fontSize.sm};
    text-decoration: underline;
    cursor: pointer;
`;

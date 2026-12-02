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
    color: #fff;

    h2 {
        margin: 0;
        font-size: 1.3rem;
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
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.07);
    }

    dt {
        font-size: 0.8rem;
        color: rgba(255, 255, 255, 0.7);
    }

    dd {
        margin: 2px 0 0;
        font-size: 1.6rem;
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
    border-radius: 999px;
    background: ${({ theme, $outline }) => ($outline ? 'transparent' : theme.colors.primary)};
    color: #fff;
    font-weight: 700;
    cursor: pointer;

    &:hover {
        background: ${({ theme, $outline }) =>
            $outline ? 'rgba(255, 255, 255, 0.1)' : theme.colors.primaryHover};
    }

    &:focus-visible {
        outline-color: #fff;
    }
`;

export const Link = styled.button`
    padding: 0;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.85);
    font-size: 0.875rem;
    text-decoration: underline;
    cursor: pointer;
`;

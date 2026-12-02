import styled from 'styled-components';

export const Banner = styled.section`
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    min-height: 220px;
    padding: 36px 44px;
    border-radius: ${({ theme }) => theme.radius.lg};
    background:
        radial-gradient(circle at 92% 110%, rgba(215, 20, 26, 0.85) 0, rgba(215, 20, 26, 0) 42%),
        linear-gradient(120deg, ${({ theme }) => theme.colors.ink} 55%, #23060a 100%);
    color: ${({ theme }) => theme.colors.inverse};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 28px 24px;
    }
`;

export const Content = styled.div`
    position: relative;
    z-index: 1;
    max-width: 560px;

    h1 {
        margin: 0 0 10px;
        font-size: clamp(1.6rem, 3vw, 2.4rem);
        font-weight: 800;
        line-height: 1.15;
    }

    p {
        margin: 0 0 22px;
        color: rgba(255, 255, 255, 0.82);
        font-size: ${({ theme }) => theme.fontSize.md};
    }
`;

export const Highlight = styled.span`
    color: ${({ theme }) => theme.colors.primary};
`;

export const Cta = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 46px;
    padding: 10px 22px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease;

    &:hover {
        background: ${({ theme }) => theme.colors.primaryHover};
    }

    &:focus-visible {
        outline-color: ${({ theme }) => theme.colors.inverse};
    }
`;

export const Illustration = styled.div`
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(2, 72px);
    gap: 14px;
    margin-right: 12px;
    transform: rotate(-6deg);

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        display: none;
    }
`;

export const Tile = styled.span<{ $color: string }>`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ $color }) => $color};
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);

    &:nth-child(2) {
        transform: translateY(24px);
    }

    &:nth-child(3) {
        grid-column: span 2;
        justify-self: center;
    }
`;

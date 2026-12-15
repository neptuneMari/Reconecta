import styled from 'styled-components';

export const Bar = styled.header`
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 76px;
    padding: 14px 32px;
    margin-bottom: 8px;
    background: color-mix(in srgb, ${({ theme }) => theme.colors.surface} 88%, transparent);
    backdrop-filter: saturate(180%) blur(12px);
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        padding: 12px 16px;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        gap: 8px;
        min-height: 64px;
        padding: 10px 12px;
    }
`;

export const SearchBox = styled.div`
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    max-width: 440px;

    > svg {
        position: absolute;
        left: 16px;
        color: ${({ theme }) => theme.colors.muted};
        pointer-events: none;
    }
`;

export const SearchInput = styled.input`
    width: 100%;
    min-height: 46px;
    padding: 10px 92px 10px 46px;
    background: ${({ theme }) => theme.colors.background};
    box-shadow: 0 1px 2px rgba(16, 17, 20, 0.04);
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.pill};
    color: ${({ theme }) => theme.colors.text};

    &::placeholder {
        color: ${({ theme }) => theme.colors.muted};
    }

    &:focus {
        outline: none;
        background: ${({ theme }) => theme.colors.surface};
        border-color: ${({ theme }) => theme.colors.primary};
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }

    &::-webkit-search-cancel-button {
        display: none;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        min-height: 40px;
        padding-right: 36px;
    }
`;

export const Kbd = styled.kbd`
    position: absolute;
    right: 12px;
    padding: 2px 8px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-bottom-width: 2px;
    border-radius: ${({ theme }) => theme.radius.xs};
    background: ${({ theme }) => theme.colors.surfaceMuted};
    font-family: inherit;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        display: none;
    }
`;

export const ClearButton = styled.button`
    position: absolute;
    right: 10px;
    display: flex;
    padding: 6px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: ${({ theme }) => theme.colors.muted};
    cursor: pointer;

    &:hover {
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Right = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    margin-left: auto;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        gap: 8px;

        > button,
        > div > button {
            width: 40px;
            height: 40px;
        }
    }
`;

export const Today = styled.span`
    padding-right: 14px;
    border-right: 1px solid ${({ theme }) => theme.colors.border};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 500;
    color: ${({ theme }) => theme.colors.muted};
    white-space: nowrap;

    &::first-letter {
        text-transform: uppercase;
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        display: none;
    }
`;

export const User = styled.button`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-weight: 700;
    text-align: left;
    cursor: pointer;

    img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
    }

    &:hover small {
        color: ${({ theme }) => theme.colors.primaryHover};
    }
    font-size: ${({ theme }) => theme.fontSize.md};

    span:first-child {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.primary};
        box-shadow:
            0 0 0 2px ${({ theme }) => theme.colors.surface},
            0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
        color: #fff;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    small {
        display: block;
        max-width: 180px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 500;
        color: ${({ theme }) => theme.colors.muted};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        span:first-child {
            width: 38px;
            height: 38px;
        }

        div {
            display: none;
        }
    }
`;

export const MenuButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;

    &:hover {
        background: ${({ theme }) => theme.colors.background};
    }
`;

export const BotaoTema = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;

    &:hover {
        border-color: ${({ theme }) => theme.colors.text};
    }
`;

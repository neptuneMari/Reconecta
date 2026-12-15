import styled from 'styled-components';

export const List = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;

    li + li {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }
`;

export const Row = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 0;

    strong {
        display: block;
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Switch = styled.input.attrs({ type: 'checkbox', role: 'switch' })`
    appearance: none;
    flex-shrink: 0;
    position: relative;
    width: 48px;
    height: 28px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.borderStrong};
    cursor: pointer;
    transition: background 0.15s ease;

    &::after {
        content: '';
        position: absolute;
        top: 3px;
        left: 3px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.surface};
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
        transition: transform 0.15s ease;
    }

    &:checked {
        background: ${({ theme }) => theme.colors.primary};
    }

    &:checked::after {
        transform: translateX(20px);
    }
`;

export const Days = styled.input`
    width: 72px;
    min-height: 38px;
    margin: 0 6px;
    padding: 4px 8px;
    border: 1.5px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    font: inherit;
`;

export const Seletor = styled.select`
    flex-shrink: 0;
    min-height: 38px;
    padding: 4px 8px;
    border: 1.5px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
`;

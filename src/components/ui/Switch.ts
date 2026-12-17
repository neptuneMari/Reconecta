import styled from 'styled-components';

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
        background: #fff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
        transition: transform 0.15s ease;
    }

    &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 3px;
    }

    &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    &:checked {
        background: ${({ theme }) => theme.colors.primary};
    }

    &:checked::after {
        transform: translateX(20px);
    }
`;

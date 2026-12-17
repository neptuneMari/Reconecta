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

    > div {
        min-width: 0;
    }

    @media (max-width: 480px) {
        flex-wrap: wrap;
        gap: 10px;
    }

    strong {
        display: block;
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export { Switch } from '../ui/Switch';

export const Days = styled.input`
    width: 72px;
    min-height: 38px;
    margin: 0 6px;
    padding: 4px 8px;
    border: 1.5px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    font: inherit;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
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

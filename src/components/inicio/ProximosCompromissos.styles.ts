import styled from 'styled-components';

export const Lista = styled.ul`
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const Item = styled.li`
    > button {
        display: grid;
        grid-template-columns: 74px minmax(0, 1fr);
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 8px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 12px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        text-align: left;
        cursor: pointer;

        &:hover {
            border-color: ${({ theme }) => theme.colors.borderStrong};
            background: ${({ theme }) => theme.colors.surfaceMuted};
        }
    }
`;

export const Quando = styled.span<{ $hoje: boolean }>`
    display: grid;
    justify-items: center;
    padding: 6px 4px;
    border-radius: 9px;
    background: ${({ theme, $hoje }) => ($hoje ? theme.colors.primarySoft : theme.colors.surfaceMuted)};
    color: ${({ theme, $hoje }) => ($hoje ? theme.colors.primary : theme.colors.text)};
    line-height: 1.2;

    small {
        font-size: 0.7rem;
        font-weight: 700;
        white-space: nowrap;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 800;
    }
`;

export const Quem = styled.span`
    min-width: 0;

    strong,
    small {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    strong {
        font-weight: 700;
    }

    small {
        font-size: ${({ theme }) => theme.fontSize.sm};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Vazio = styled.p`
    margin: 0;
    padding: 14px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surfaceMuted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

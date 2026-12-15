import styled from 'styled-components';

export const Lista = styled.ul`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 10px;
    padding: 0;
    list-style: none;
`;

export const Tag = styled.li`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 4px 3px 10px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;

    button {
        display: inline-flex;
        padding: 2px;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        cursor: pointer;

        &:hover {
            background: ${({ theme }) => theme.colors.surface};
        }
    }
`;

export const Nova = styled.form`
    display: flex;
    gap: 8px;

    input {
        flex: 1;
        min-width: 0;
        min-height: 38px;
        padding: 6px 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 10px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.sm};

        &:focus {
            outline: none;
            border-color: ${({ theme }) => theme.colors.primary};
            box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primarySoft};
        }
    }
`;

export const Sugestoes = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};

    button {
        padding: 2px 10px;
        border: 1px dashed ${({ theme }) => theme.colors.borderStrong};
        border-radius: ${({ theme }) => theme.radius.pill};
        background: transparent;
        color: ${({ theme }) => theme.colors.text};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        cursor: pointer;

        &:hover {
            border-color: ${({ theme }) => theme.colors.primary};
            color: ${({ theme }) => theme.colors.primary};
        }
    }
`;

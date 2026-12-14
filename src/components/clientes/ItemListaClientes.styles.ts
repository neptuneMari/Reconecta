import styled, { css } from 'styled-components';

export const columns = css`
    display: grid;
    grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1.5fr) 96px;
    align-items: center;
    gap: 16px;
    padding: 12px 14px;

    @container contacts (max-width: 760px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;

        & > :nth-child(2),
        & > :nth-child(5) {
            display: none;
        }
    }
`;

export const Item = styled.li`
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) 76px;
    align-items: center;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }
`;

export const Row = styled.button<{ $selected: boolean }>`
    ${columns}
    position: relative;
    width: 100%;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $selected }) => ($selected ? theme.colors.primarySoft : 'transparent')};
    color: inherit;
    text-align: left;
    cursor: pointer;
    transition: background 0.12s ease;

    &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 10px;
        bottom: 10px;
        width: 3px;
        border-radius: 3px;
        background: ${({ theme, $selected }) => ($selected ? theme.colors.primary : 'transparent')};
    }

    &:hover {
        background: ${({ theme, $selected }) => ($selected ? theme.colors.primarySoft : theme.colors.surfaceMuted)};
    }

    &:disabled {
        cursor: default;
        background: transparent;
    }

    @container contacts (max-width: 760px) {
        & > :nth-child(3),
        & > :nth-child(4) {
            display: none;
        }
    }
`;

export const Person = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
`;

export const Info = styled.div`
    min-width: 0;

    strong {
        display: block;
        overflow: hidden;
        font-weight: 600;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    small {
        display: block;
        color: ${({ theme }) => theme.colors.muted};
        overflow: hidden;
        font-size: ${({ theme }) => theme.fontSize.sm};
        white-space: nowrap;
        text-overflow: ellipsis;
        font-variant-numeric: tabular-nums;
    }
`;

export const Channel = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};

    svg {
        flex-shrink: 0;
    }
`;

export const Cell = styled.div`
    min-width: 0;
`;

export const Mobile = styled.div`
    display: none;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding-left: 48px;

    @container contacts (max-width: 760px) {
        display: flex;
    }
`;

export const Time = styled.time`
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
    white-space: nowrap;
    text-align: right;
    font-variant-numeric: tabular-nums;
`;

export const SelectBox = styled.label`
    display: flex;
    justify-content: center;
    align-items: center;

    input {
        width: 16px;
        height: 16px;
        accent-color: ${({ theme }) => theme.colors.primary};
        cursor: pointer;
    }
`;

export const BotaoContato = styled.button`
    display: inline-flex;
    width: 34px;
    height: 34px;
    align-items: center;
    justify-content: center;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 9px;
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primary};
    cursor: pointer;

    &:hover:not(:disabled) {
        background: ${({ theme }) => theme.colors.primarySoft};
    }

    &:disabled {
        color: ${({ theme }) => theme.colors.muted};
        cursor: not-allowed;
    }
`;

export const SeloRetorno = styled.span<{ $late: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    align-self: flex-start;
    margin-top: 2px;
    padding: 1px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $late }) => ($late ? theme.colors.primarySoft : '#E3EEFB')};
    color: ${({ theme, $late }) => ($late ? theme.colors.danger : '#1F4E8A')};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    white-space: nowrap;
`;

export const Acoes = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    padding-right: 4px;
`;

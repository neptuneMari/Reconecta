import styled from 'styled-components';

export const Agendado = styled.div<{ $late: boolean }>`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $late }) => ($late ? theme.colors.primarySoft : theme.colors.successBg)};
    color: ${({ theme, $late }) => ($late ? theme.colors.danger : theme.colors.success)};
    font-size: ${({ theme }) => theme.fontSize.sm};

    svg {
        flex-shrink: 0;
        margin-top: 1px;
    }

    div {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    span {
        color: ${({ theme }) => theme.colors.text};
    }
`;

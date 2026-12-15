import styled from 'styled-components';
import { Button } from '../ui/Button';

export const Status = styled.div<{ $tone: 'ok' | 'idle' | 'error' }>`
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
    padding: 12px 14px;
    border: 1.5px dashed
        ${({ theme, $tone }) =>
            ({ ok: theme.colors.excel, idle: theme.colors.borderStrong, error: theme.colors.danger })[$tone]};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $tone }) =>
        ({
            ok: 'light-dark(#EEF8F2, #14281C)',
            idle: 'light-dark(#FAFAFB, #1B1E25)',
            error: theme.colors.primarySoft,
        })[$tone]};
    font-size: ${({ theme }) => theme.fontSize.sm};

    strong {
        display: block;
        overflow-wrap: anywhere;
    }

    span {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Dot = styled.i<{ $tone: 'ok' | 'idle' | 'error' }>`
    flex-shrink: 0;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${({ theme, $tone }) =>
        ({ ok: theme.colors.excel, idle: theme.colors.borderStrong, error: theme.colors.danger })[$tone]};
`;

export const Actions = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

export const ExcelButton = styled(Button)`
    background: ${({ theme }) => theme.colors.excel};
    color: ${({ theme }) => theme.colors.inverse};
    box-shadow: none;

    &:hover:not(:disabled) {
        background: light-dark(#155232, #8fd9ae);
    }
`;

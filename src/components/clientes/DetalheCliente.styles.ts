import styled from 'styled-components';
import { Button } from '../ui/Button';

export const Header = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 16px;

    h2 {
        margin: 0 0 2px;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    p {
        margin: 0;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
        overflow-wrap: anywhere;
    }
`;

export const CloseButton = styled(Button)`
    margin-left: auto;
    min-height: 36px;
    padding: 6px;
`;

export const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 20px;

    button {
        min-height: 38px;
        padding: 6px 12px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    button:first-child {
        flex: 1 1 180px;
        min-height: 44px;
    }
`;

export const SummaryGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 16px;
`;

export const SummaryItem = styled.div`
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 64px;
    justify-content: center;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};

    span {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        text-transform: uppercase;
        letter-spacing: 0.04em;
    }

    strong {
        margin-top: 4px;
        overflow-wrap: anywhere;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

export const Section = styled.section`
    padding: 16px 0;
    border-top: 1px solid ${({ theme }) => theme.colors.border};

    h3 {
        margin: 0 0 10px;
        font-size: ${({ theme }) => theme.fontSize.md};
    }
`;

export const Chips = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
`;

export const Chip = styled.button<{ $active: boolean }>`
    min-height: 34px;
    padding: 4px 12px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`;

export const Textarea = styled.textarea`
    width: 100%;
    min-height: 84px;
    padding: 10px 12px;
    border: 1.5px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
    resize: vertical;

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.primary};
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }
`;

export const Row = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 10px;
`;

export const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 14px;
`;

export const Timeline = styled.ol`
    margin: 0;
    padding: 0;
    list-style: none;

    li {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 12px;
        padding: 8px 0;
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
    }

    time {
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
    }

    details {
        margin-top: 6px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    summary {
        color: ${({ theme }) => theme.colors.primary};
        cursor: pointer;
    }

    pre {
        max-height: 160px;
        overflow: auto;
        white-space: pre-wrap;
        font: inherit;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Muted = styled.p`
    margin: 0;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

export const Hint = styled.p`
    margin: -4px 0 10px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
`;

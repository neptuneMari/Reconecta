import styled from 'styled-components';

export const Summary = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 16px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export const SummaryItem = styled.button<{ $active: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 2px;
    min-height: 64px;
    padding: 10px 12px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.text : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $active }) => ($active ? theme.colors.surface : theme.colors.surfaceMuted)};
    box-shadow: ${({ theme, $active }) => ($active ? `inset 0 0 0 1px ${theme.colors.text}` : 'none')};
    color: inherit;
    text-align: left;
    cursor: pointer;
    transition:
        border-color 0.15s ease,
        background 0.15s ease;

    &:hover:not(:disabled) {
        border-color: ${({ theme }) => theme.colors.borderStrong};
        background: ${({ theme }) => theme.colors.surface};
    }

    &:disabled {
        cursor: default;
    }

    span {
        overflow: hidden;
        max-width: 100%;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.lg};
        line-height: 1.1;
    }
`;

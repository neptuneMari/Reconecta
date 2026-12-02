import styled from 'styled-components';

export const BulkBar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 12px 0;
    padding: 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};

    > strong {
        margin-right: auto;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    > small {
        flex: 1 0 100%;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
    }

    button {
        min-height: 36px;
        padding: 6px 10px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;

export const SelectControl = styled.select`
    min-height: 36px;
    max-width: 220px;
    padding: 6px 28px 6px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: ${({ theme }) => theme.fontSize.sm};
`;

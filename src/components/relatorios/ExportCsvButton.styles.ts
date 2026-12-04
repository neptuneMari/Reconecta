import styled from 'styled-components';

export const ExportOptions = styled.details`
    position: relative;
    color: ${({ theme }) => theme.colors.text};
    font-size: ${({ theme }) => theme.fontSize.sm};

    summary {
        min-height: 38px;
        display: flex;
        align-items: center;
        padding: 6px 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        font-weight: 600;
        cursor: pointer;
    }

    > div {
        position: absolute;
        z-index: 3;
        top: calc(100% + 6px);
        right: 0;
        display: grid;
        min-width: 220px;
        gap: 8px;
        padding: 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.radius.sm};
        background: ${({ theme }) => theme.colors.surface};
        box-shadow: ${({ theme }) => theme.shadow};
    }

    label {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    input {
        accent-color: ${({ theme }) => theme.colors.primary};
    }
`;

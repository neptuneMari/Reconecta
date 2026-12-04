import styled from 'styled-components';

export const Box = styled.section`
    display: flex;
    flex-direction: column;
    gap: 14px;
    height: 100%;
    padding: 24px;
    border-radius: ${({ theme }) => theme.radius.md};
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};

    h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.md};
        font-weight: 700;
    }
`;

export const Big = styled.p`
    margin: 0;
    font-size: 2.25rem;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.success};
    font-variant-numeric: tabular-nums;
    line-height: 1;

    small {
        display: block;
        margin-top: 8px;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 400;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Total = styled.p`
    margin: 0;
    padding: 10px 12px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};
    font-size: ${({ theme }) => theme.fontSize.sm};
`;

export const Note = styled.p`
    margin: 0;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
`;

export const CopyButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: auto;
    min-height: 42px;
    padding: 8px 16px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font-weight: 600;
    cursor: pointer;

    &:hover {
        border-color: ${({ theme }) => theme.colors.text};
    }
`;

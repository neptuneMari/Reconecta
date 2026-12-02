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

export const SummaryItem = styled.div`
    display: flex;
    flex-direction: column;
    min-height: 64px;
    justify-content: center;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceMuted};

    strong {
        font-size: ${({ theme }) => theme.fontSize.lg};
        line-height: 1.1;
    }

    span {
        margin-top: 4px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        white-space: nowrap;
    }
`;

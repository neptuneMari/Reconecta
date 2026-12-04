import styled from 'styled-components';

export const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    overflow-y: auto;
    background: rgba(16, 17, 20, 0.45);
`;

export const Panel = styled.form`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 460px;
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    padding: 28px;
    background: ${({ theme }) => theme.colors.surface};
    border-radius: ${({ theme }) => theme.radius.md};
    box-shadow: ${({ theme }) => theme.shadowHover};

    h2 {
        margin: 0;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    > p {
        margin: -8px 0 4px;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Detalhes = styled.details`
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};

    summary {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 12px 14px;
        font-weight: 600;
        cursor: pointer;
        list-style: none;

        &::-webkit-details-marker {
            display: none;
        }

        small {
            color: ${({ theme }) => theme.colors.muted};
            font-weight: 400;
        }

        svg {
            margin-left: auto;
            transition: transform 0.15s ease;
        }
    }

    &[open] summary svg {
        transform: rotate(180deg);
    }
`;

export const CamposDetalhes = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px 14px 16px;
`;

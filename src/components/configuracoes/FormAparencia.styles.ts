import styled from 'styled-components';

export const Opcoes = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-top: 16px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

export const Opcao = styled.button<{ $active: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 16px;
    border: 1.5px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.surface)};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    text-align: left;
    cursor: pointer;

    svg {
        color: ${({ theme }) => theme.colors.primary};
    }

    small {
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
    }
`;

export const SecaoVisual = styled.section`
    margin-top: 24px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    padding-top: 16px;
    h3 {
        margin: 0 0 12px;
        font-size: 1rem;
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;
export const Preferencia = styled.label`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    span {
        display: grid;
        gap: 4px;
        min-width: 0;
    }
    margin-bottom: 8px;
`;

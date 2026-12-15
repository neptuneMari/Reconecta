import styled from 'styled-components';

export const Filtros = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 18px;
`;

export const Filtro = styled.button<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 4px 12px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;

    small {
        font-size: ${({ theme }) => theme.fontSize.xs};
        opacity: 0.75;
    }

    &:disabled {
        opacity: 0.45;
        cursor: default;
    }
`;

export const Mes = styled.section`
    & + & {
        margin-top: 18px;
    }

    h3 {
        margin: 0 0 8px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Eventos = styled.ol`
    position: relative;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
        position: relative;
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        gap: 12px;
        padding: 8px 0;
    }

    li:not(:last-child)::before {
        content: '';
        position: absolute;
        top: 50px;
        bottom: -8px;
        left: 19px;
        width: 2px;
        background: ${({ theme }) => theme.colors.border};
    }

    strong {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.sm};
        font-weight: 600;
    }

    small {
        display: block;
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
    }

    time {
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
        white-space: nowrap;
    }

    details {
        margin-top: 6px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    summary {
        color: ${({ theme }) => theme.colors.primary};
        font-weight: 600;
        cursor: pointer;
    }

    pre {
        max-height: 200px;
        margin: 8px 0 0;
        padding: 10px 12px;
        overflow: auto;
        border-radius: 10px;
        background: ${({ theme }) => theme.colors.surfaceMuted};
        white-space: pre-wrap;
        font: inherit;
        color: ${({ theme }) => theme.colors.text};
    }
`;

export const Vazio = styled.p`
    margin: 0;
    padding: 16px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surfaceMuted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

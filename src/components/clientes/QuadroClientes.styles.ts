import styled from 'styled-components';

export const Board = styled.div`
    display: grid;
    grid-template-columns: repeat(5, minmax(200px, 1fr));
    gap: 12px;
    overflow-x: auto;
    padding-bottom: 6px;
`;

export const Column = styled.section<{ $isTarget: boolean; $canDrop: boolean }>`
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 240px;
    padding: 12px;
    border: 2px dashed ${({ theme, $isTarget }) => ($isTarget ? theme.colors.primary : 'transparent')};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme, $isTarget }) => ($isTarget ? theme.colors.primarySoft : theme.colors.surfaceMuted)};
    opacity: ${({ $canDrop }) => ($canDrop ? 1 : 0.55)};
    transition: background 0.15s ease;

    h3 {
        display: flex;
        justify-content: space-between;
        margin: 0 0 4px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    h3 span {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const Card = styled.button`
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};
    text-align: left;
    font: inherit;
    cursor: grab;

    &:hover {
        border-color: ${({ theme }) => theme.colors.borderStrong};
    }

    &:active {
        cursor: grabbing;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSize.sm};
    }

    small {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: ${({ theme }) => theme.fontSize.xs};
        color: ${({ theme }) => theme.colors.muted};
    }
`;

export const More = styled.p`
    margin: 4px 0 0;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
    text-align: center;
`;

export const Hint = styled.p`
    margin: 0 0 12px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;

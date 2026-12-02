import styled from 'styled-components';

export const Title = styled.h2`
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 16px;
    font-size: 1.15rem;
    font-weight: 800;

    svg {
        color: ${({ theme }) => theme.colors.primary};
    }
`;

export const Grid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
`;

export const Action = styled.button<{ $background: string; $color: string }>`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 92px;
    padding: 12px 8px;
    border: 1px solid transparent;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ $background }) => $background};
    color: ${({ theme }) => theme.colors.text};
    font-size: 0.85rem;
    font-weight: 600;
    text-align: center;
    cursor: pointer;
    transition:
        transform 0.15s ease,
        border-color 0.15s ease;

    svg {
        color: ${({ $color }) => $color};
    }

    &:hover {
        border-color: ${({ $color }) => $color};
        transform: translateY(-2px);
    }
`;

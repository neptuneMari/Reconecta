import styled from 'styled-components';

export const Circle = styled.span<{ $background: string; $color: string }>`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: ${({ $background }) => $background};
    color: ${({ $color }) => $color};
`;

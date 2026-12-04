import styled from 'styled-components';

export const Circle = styled.span<{ $color: { background: string; text: string }; $size: number }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: ${({ $size }) => $size}px;
    height: ${({ $size }) => $size}px;
    border-radius: 50%;
    font-size: ${({ $size }) => ($size > 48 ? '1.1rem' : '0.82rem')};
    font-weight: 700;
    letter-spacing: 0.02em;
    background: ${({ $color }) => $color.background};
    color: ${({ $color }) => $color.text};
    box-shadow: inset 0 0 0 1px rgba(16, 17, 20, 0.04);
`;

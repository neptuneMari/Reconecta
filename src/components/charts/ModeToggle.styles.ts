import styled from 'styled-components';

export const Group = styled.div`
    display: inline-flex;
    padding: 3px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 999px;
    background: ${({ theme }) => theme.colors.background};
`;

export const Option = styled.button<{ $active: boolean }>`
    min-height: 32px;
    padding: 4px 12px;
    border: 0;
    border-radius: 999px;
    background: ${({ theme, $active }) => ($active ? theme.colors.ink : 'transparent')};
    color: ${({ theme, $active }) => ($active ? '#fff' : theme.colors.muted)};
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
`;

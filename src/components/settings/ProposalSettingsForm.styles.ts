import styled from 'styled-components';

export const Tabs = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

export const TemplateChip = styled.button<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 38px;
    padding: 6px 14px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.ink : theme.colors.border)};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $active }) => ($active ? theme.colors.ink : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? theme.colors.inverse : theme.colors.text)};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 600;
    cursor: pointer;
`;

export const Default = styled.span`
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    padding: 1px 6px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.inverse};
`;

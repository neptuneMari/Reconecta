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
    border-radius: 999px;
    background: ${({ theme, $active }) => ($active ? theme.colors.ink : theme.colors.surface)};
    color: ${({ theme, $active }) => ($active ? '#fff' : theme.colors.text)};
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
`;

export const Default = styled.span`
    font-size: 0.7rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 999px;
    background: ${({ theme }) => theme.colors.primary};
    color: #fff;
`;

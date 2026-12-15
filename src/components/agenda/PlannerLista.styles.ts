import styled from 'styled-components';
import { tons, type Tom } from './Planner.styles';

const linkCss = `
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }
`;

export const DiaBotao = styled.button<{ $today: boolean }>`
    ${linkCss}
    color: ${({ theme, $today }) => ($today ? theme.colors.primaryHover : theme.colors.text)};
    font-weight: ${({ $today }) => ($today ? 700 : 500)};
    text-transform: capitalize;
`;

export const Cliente = styled.button`
    ${linkCss}
    color: ${({ theme }) => theme.colors.text};
    font-weight: 600;
`;

export const Observacao = styled.span`
    display: block;
    overflow: hidden;
    max-width: 280px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.xs};
    text-overflow: ellipsis;
`;

export const Selo = styled.span<{ $tone: Tom | 'cancelado' }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme, $tone }) =>
        $tone === 'cancelado' ? theme.colors.surfaceMuted : tons(theme)[$tone].background};
    color: ${({ theme, $tone }) => ($tone === 'cancelado' ? theme.colors.muted : tons(theme)[$tone].text)};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 500;
`;

export const BarraLista = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 20px;
    padding: 14px 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    > span {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        font-weight: 600;
    }
`;

export const Vazia = styled.p`
    margin: 0;
    padding: 32px 16px;
    color: ${({ theme }) => theme.colors.muted};
    text-align: center;
`;

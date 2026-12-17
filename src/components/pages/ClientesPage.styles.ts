import styled from 'styled-components';
import { Button } from '../ui/Button';
import { cartao } from '../agenda/Planner.styles';

export const Layout = styled.div<{ $hasDetail: boolean }>`
    display: grid;
    grid-template-columns: ${({ $hasDetail }) => ($hasDetail ? 'minmax(0, 1fr) 420px' : 'minmax(0, 1fr)')};
    align-items: start;
    gap: 24px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: minmax(0, 1fr);

        & > :first-child {
            display: ${({ $hasDetail }) => ($hasDetail ? 'none' : 'block')};
        }
    }
`;

export const Painel = styled.section<{ $padded: boolean }>`
    ${cartao}
    overflow: hidden;
    padding: ${({ $padded }) => ($padded ? '16px' : '0')};
`;

export const BotaoTopo = styled(Button)`
    min-height: 38px;
    box-shadow: none;
`;

export const ResumoLista = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding: 14px 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    small {
        color: ${({ theme }) => theme.colors.muted};
    }
`;

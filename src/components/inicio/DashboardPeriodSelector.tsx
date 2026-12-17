import styled from 'styled-components';
import { PERIOD_LABELS } from '../../utils/relatorios';
import { Select } from './GraficoEvolucao.styles';
import type { PeriodoDashboard } from './dashboardFilters';
const Bar = styled.section`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding: 12px 16px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.surface};
    border-radius: 12px;
    p {
        margin: 4px 0 0;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
    label {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
    }
`;
const options: PeriodoDashboard[] = ['tudo', '7d', '30d', '90d'];
export function FiltroDashboard({
    value,
    onChange,
    total,
}: {
    value: PeriodoDashboard;
    onChange: (value: PeriodoDashboard) => void;
    total: number;
}) {
    return (
        <Bar aria-label="Filtro do painel">
            <div>
                <strong>Visão geral · {total.toLocaleString('pt-BR')} clientes</strong>
                <p>
                    Clientes cadastrados ou com atividade no período. Propostas e respostas respeitam o
                    período. O funil e os interessados mostram o status atual; tendências mostram os últimos
                    30 dias.
                </p>
            </div>
            <label>
                Atividade{' '}
                <Select value={value} onChange={(e) => onChange(e.target.value as PeriodoDashboard)}>
                    {options.map((p) => (
                        <option key={p} value={p}>
                            {PERIOD_LABELS[p]}
                        </option>
                    ))}
                </Select>
            </label>
        </Bar>
    );
}

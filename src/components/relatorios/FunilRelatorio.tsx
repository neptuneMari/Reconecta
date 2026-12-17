import styled from 'styled-components';
import type { ResumoRelatorio } from '../../utils/relatorios';

const Rows = styled.div`
    display: grid;
    gap: 16px;
`;
const Row = styled.div`
    display: grid;
    gap: 6px;
    font-size: ${({ theme }) => theme.fontSize.sm};
`;
const Label = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    strong {
        font-variant-numeric: tabular-nums;
    }
`;
const Track = styled.div`
    height: 12px;
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.background};
    overflow: hidden;
`;
const Fill = styled.div<{ $color: string; $width: number }>`
    height: 100%;
    border-radius: 8px;
    background: ${({ $color }) => $color};
    width: ${({ $width }) => $width}%;
`;
const Note = styled.p`
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
    margin: 0;
`;

export function FunilRelatorio({ summary }: { summary: ResumoRelatorio }) {
    const total = summary.clientesComProposta;
    const stages = [
        { label: 'Com proposta', value: total, color: '#2563EB' },
        { label: 'Responderam', value: summary.responded, color: '#0891B2' },
        { label: 'Interessados ou encaminhados', value: summary.interessados, color: '#16A34A' },
        {
            label: 'Encaminhados ao especialista',
            value: summary.byResponse['Encaminhado ao especialista'],
            color: '#8B5CF6',
        },
    ];
    return (
        <Rows>
            {stages.map(({ label, value, color }) => {
                const percent = total ? Math.round((value / total) * 100) : 0;
                return (
                    <Row key={label}>
                        <Label>
                            <span>{label}</span>
                            <strong>
                                {value.toLocaleString('pt-BR')} · {percent}%
                            </strong>
                        </Label>
                        <Track aria-hidden="true">
                            <Fill $color={color} $width={Math.max(0, Math.min(100, percent))} />
                        </Track>
                    </Row>
                );
            })}
            <Note>
                {total
                    ? 'Percentuais sobre clientes com proposta. Considera a resposta atual do cadastro, não o histórico de transições.'
                    : 'Nenhum cliente com proposta neste período.'}
            </Note>
        </Rows>
    );
}

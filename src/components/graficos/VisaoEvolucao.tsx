import { useMemo, useState } from 'react';
import { Chart, type ChartOption } from './Chart';
import type { LinhaEvolucao } from './chartOptions';
import { Group, Option } from './ModeToggle.styles';
import { SelectField } from '../ui/SelectField';
import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas } from '../ui/tabela';

const coluna = criarColunas<LinhaEvolucao>();
const columns = [
    coluna.accessor('periodo', { header: 'Período', enableSorting: false }),
    coluna.accessor('clientes', { header: 'Clientes', meta: { align: 'right' } }),
    coluna.accessor('propostas', { header: 'Propostas', meta: { align: 'right' } }),
    coluna.accessor('respostas', { header: 'Respostas', meta: { align: 'right' } }),
];

export function VisaoEvolucao({
    option,
    rows,
    height,
    ariaLabel,
    renderDetalhes,
}: {
    option: ChartOption;
    rows: LinhaEvolucao[];
    height: number;
    ariaLabel: string;
    renderDetalhes?: (index: number) => React.ReactNode;
}) {
    const [view, setView] = useState<'grafico' | 'tabela'>('grafico');
    const [selected, setSelected] = useState<number | null>(null);
    const filtered = useMemo(
        () => (selected === null ? rows : rows.filter((row) => row.id === String(selected))),
        [rows, selected],
    );
    return (
        <>
            <Group role="group" aria-label="Visualização dos dados" style={{ marginBottom: 12 }}>
                <Option
                    type="button"
                    $active={view === 'grafico'}
                    aria-pressed={view === 'grafico'}
                    onClick={() => {
                        setView('grafico');
                        setSelected(null);
                    }}
                >
                    Gráfico
                </Option>
                <Option
                    type="button"
                    $active={view === 'tabela'}
                    aria-pressed={view === 'tabela'}
                    onClick={() => {
                        setView('tabela');
                        setSelected(null);
                    }}
                >
                    Tabela
                </Option>
                {selected !== null && (
                    <Option type="button" $active={false} onClick={() => setSelected(null)}>
                        Limpar seleção
                    </Option>
                )}
            </Group>
            {view === 'grafico' ? (
                <Chart
                    option={option}
                    height={height}
                    ariaLabel={ariaLabel}
                    onSelect={(index) => {
                        setSelected(index);
                        setView('tabela');
                    }}
                />
            ) : (
                <TabelaDados
                    columns={columns}
                    data={filtered}
                    getRowId={(row) => row.id}
                    pageSize={7}
                    freezeFirstColumn
                    itemLabel="períodos"
                />
            )}
            {view === 'tabela' && renderDetalhes && selected === null && (
                <SelectField
                    label="Detalhar período"
                    value=""
                    onChange={(event) => setSelected(Number(event.target.value))}
                >
                    <option value="" disabled>
                        Escolha uma data
                    </option>
                    {rows.map((row) => (
                        <option key={row.id} value={row.id}>
                            {row.periodo}
                        </option>
                    ))}
                </SelectField>
            )}
            {selected !== null && renderDetalhes?.(selected)}
        </>
    );
}

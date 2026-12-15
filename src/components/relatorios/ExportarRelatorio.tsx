import { useState } from 'react';
import { FileSpreadsheet, FileText, Sheet } from 'lucide-react';
import { downloadCsv, downloadRelatorio } from '../../services/planilha';
import type { Cliente } from '../../types/cliente';
import {
    ALL_EXPORT_FIELDS,
    buildPeriodCsv,
    periodCsvFileName,
    REPORT_EXPORT_FIELDS,
    type ExportField,
} from '../../utils/relatorioCsv';
import type { DateRange, LinhaComparacao, ResumoRelatorio } from '../../utils/relatorios';
import { Button } from '../ui/Button';
import { ExportOptions } from './ExportarRelatorio.styles';

interface ExportarRelatorioProps {
    clientes: Cliente[];
    range: DateRange;
    periodo: string;
    resumo: ResumoRelatorio;
    comparacao?: LinhaComparacao[];
}

export const ExportarRelatorio = ({
    clientes,
    range,
    periodo,
    resumo,
    comparacao,
}: ExportarRelatorioProps) => {
    const [fields, setFields] = useState<ExportField[]>(ALL_EXPORT_FIELDS);
    const [gerando, setGerando] = useState(false);

    const toggleField = (id: ExportField, isChecked: boolean) =>
        setFields((current) => (isChecked ? [...current, id] : current.filter((field) => field !== id)));

    const exportExcel = async () => {
        setGerando(true);
        try {
            await downloadRelatorio({ clientes, range, periodo, resumo, comparacao, campos: fields });
        } finally {
            setGerando(false);
        }
    };
    const exportCsv = () => downloadCsv(buildPeriodCsv(clientes, range, fields), periodCsvFileName(range));
    const semDados = clientes.length === 0 || fields.length === 0;

    return (
        <>
            <ExportOptions>
                <summary>Colunas dos clientes</summary>
                <div>
                    {REPORT_EXPORT_FIELDS.map(({ id, label }) => (
                        <label key={id}>
                            <input
                                type="checkbox"
                                checked={fields.includes(id)}
                                onChange={({ target }) => toggleField(id, target.checked)}
                            />
                            {label}
                        </label>
                    ))}
                </div>
            </ExportOptions>
            <Button $variant="secondary" onClick={() => void exportExcel()} disabled={semDados || gerando}>
                <FileSpreadsheet size={16} aria-hidden="true" />
                {gerando ? 'Gerando…' : 'Excel'}
            </Button>
            <Button $variant="secondary" onClick={exportCsv} disabled={semDados}>
                <Sheet size={16} aria-hidden="true" />
                CSV
            </Button>
            <Button
                $variant="secondary"
                onClick={() => window.print()}
                title="Abre a impressão: escolha “Salvar como PDF”"
            >
                <FileText size={16} aria-hidden="true" />
                PDF
            </Button>
        </>
    );
};

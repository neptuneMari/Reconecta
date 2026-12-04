import { useState } from 'react';
import { Download } from 'lucide-react';
import { downloadCsv } from '../../services/planilha';
import type { Cliente } from '../../types/cliente';
import {
    ALL_EXPORT_FIELDS,
    buildPeriodCsv,
    periodCsvFileName,
    REPORT_EXPORT_FIELDS,
    type ExportField,
} from '../../utils/relatorioCsv';
import type { DateRange } from '../../utils/relatorios';
import { Button } from '../ui/Button';
import { ExportOptions } from './ExportCsvButton.styles';

interface ExportCsvButtonProps {
    clientes: Cliente[];
    range: DateRange;
}

export const ExportCsvButton = ({ clientes, range }: ExportCsvButtonProps) => {
    const [fields, setFields] = useState<ExportField[]>(ALL_EXPORT_FIELDS);

    const toggleField = (id: ExportField, isChecked: boolean) =>
        setFields((current) => (isChecked ? [...current, id] : current.filter((field) => field !== id)));

    const exportCsv = () => downloadCsv(buildPeriodCsv(clientes, range, fields), periodCsvFileName(range));

    return (
        <>
            <ExportOptions>
                <summary>Campos do CSV</summary>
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
            <Button
                $variant="secondary"
                onClick={exportCsv}
                disabled={clientes.length === 0 || fields.length === 0}
            >
                <Download size={16} aria-hidden="true" />
                Exportar período (.csv)
            </Button>
        </>
    );
};

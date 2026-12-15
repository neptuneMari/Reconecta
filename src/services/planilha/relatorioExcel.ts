import type { Cliente } from '../../types/cliente';
import { REPORT_EXPORT_FIELDS, type ExportField } from '../../utils/relatorioCsv';
import {
    descreverEspera,
    toInputDate,
    type DateRange,
    type LinhaComparacao,
    type ResumoRelatorio,
} from '../../utils/relatorios';
import { newWorkbook } from './excel';

const VERMELHO = 'FFD7141A';

const isInRange = (date: string, { start, end }: DateRange) =>
    new Date(date) >= start && new Date(date) <= end;

const cabecalho = (row: { font: unknown; fill: unknown }) => {
    row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: VERMELHO } };
};

export interface DadosRelatorioExcel {
    clientes: Cliente[];
    range: DateRange;
    periodo: string;
    resumo: ResumoRelatorio;
    comparacao?: LinhaComparacao[];
    campos: ExportField[];
}

export const buildRelatorioExcel = async ({
    clientes,
    range,
    periodo,
    resumo,
    comparacao,
    campos,
}: DadosRelatorioExcel): Promise<ArrayBuffer> => {
    const workbook = await newWorkbook();

    const sheetResumo = workbook.addWorksheet('Resumo');
    sheetResumo.columns = [
        { header: 'Medida', key: 'label', width: 32 },
        { header: 'Este período', key: 'atual', width: 18 },
        { header: 'Período anterior', key: 'anterior', width: 18 },
        { header: 'Variação', key: 'variacao', width: 14 },
    ];
    cabecalho(sheetResumo.getRow(1));
    const linhas: Pick<LinhaComparacao, 'label' | 'atual' | 'anterior' | 'variacao'>[] = comparacao ?? [
        { label: 'Clientes cadastrados', atual: String(resumo.novosClientes), anterior: '', variacao: '' },
        {
            label: 'Contatos realizados',
            atual: String(resumo.contatosRealizados),
            anterior: '',
            variacao: '',
        },
        { label: 'Ligações', atual: String(resumo.ligacoes), anterior: '', variacao: '' },
        { label: 'Clientes que responderam', atual: String(resumo.responded), anterior: '', variacao: '' },
        { label: 'Taxa de resposta', atual: `${resumo.responseRate}%`, anterior: '', variacao: '' },
        { label: 'Interessados', atual: String(resumo.interessados), anterior: '', variacao: '' },
        { label: 'Não interessados', atual: String(resumo.naoInteressados), anterior: '', variacao: '' },
        {
            label: 'Tempo médio de resposta',
            atual: descreverEspera(resumo.tempoMedioResposta),
            anterior: '',
            variacao: '',
        },
    ];
    sheetResumo.addRows(linhas);
    sheetResumo.addRow([]);
    sheetResumo.addRow([`Período: ${periodo} (${toInputDate(range.start)} a ${toInputDate(range.end)})`]);
    sheetResumo.addRow([`Gerado pelo Reconecta em ${new Date().toLocaleString('pt-BR')}`]);

    const fields = REPORT_EXPORT_FIELDS.filter(({ id }) => campos.includes(id));
    const sheetClientes = workbook.addWorksheet('Clientes', { views: [{ state: 'frozen', ySplit: 1 }] });
    sheetClientes.columns = fields.map(({ id, label }) => ({ header: label, key: id, width: 22 }));
    cabecalho(sheetClientes.getRow(1));
    clientes
        .filter(({ history }) => history.some(({ date }) => isInRange(date, range)))
        .forEach((cliente) =>
            sheetClientes.addRow(Object.fromEntries(fields.map(({ id, value }) => [id, value(cliente)]))),
        );

    return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
};

export const relatorioExcelFileName = ({ start, end }: DateRange): string =>
    `relatorio-reconecta-${toInputDate(start)}-${toInputDate(end)}.xlsx`;

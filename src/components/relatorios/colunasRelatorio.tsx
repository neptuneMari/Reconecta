import type { IndicadoresOperacionais, ItemSemResposta, LinhaComparacao } from '../../utils/relatorios';
import { formatOptionalPhone } from '../../utils/telefone';
import { criarColunas, type ColunaTabela } from '../ui/tabela';
import { CanalChip, ClienteCelula, EsperaChip, MedidorTaxa } from './CelulasTabela';
import { LinkButton, Variacao } from './CelulasTabela.styles';

type LinhaCanal = IndicadoresOperacionais['channels'][number];
type LinhaTipoMensagem = IndicadoresOperacionais['messageTypes'][number];
type LinhaTaxa = { sent: number; responded: number; rate: number };

const colunasDeTaxa = <Row extends LinhaTaxa>(): ColunaTabela<Row>[] => {
    const coluna = criarColunas<Row>();
    return [
        coluna.accessor((row) => row.responded, {
            id: 'responded',
            header: 'Responderam',
            cell: ({ row }) => `${row.original.responded} de ${row.original.sent}`,
            meta: { align: 'right' },
        }),
        coluna.accessor((row) => row.rate, {
            id: 'rate',
            header: 'Taxa',
            cell: ({ getValue }) => <MedidorTaxa rate={getValue()} />,
            meta: { align: 'right' },
        }),
    ];
};

const canal = criarColunas<LinhaCanal>();
export const COLUNAS_CANAL: ColunaTabela<LinhaCanal>[] = [
    canal.accessor('channel', {
        header: 'Canal',
        cell: ({ getValue }) => <CanalChip channel={getValue()} />,
    }),
    ...colunasDeTaxa<LinhaCanal>(),
];

const tipo = criarColunas<LinhaTipoMensagem>();
export const COLUNAS_TIPO_MENSAGEM: ColunaTabela<LinhaTipoMensagem>[] = [
    tipo.accessor('name', { header: 'Tipo' }),
    ...colunasDeTaxa<LinhaTipoMensagem>(),
];

const semResposta = criarColunas<ItemSemResposta>();
export const buildColunasSemResposta = (
    now: Date,
    onOpenCliente: (id: string) => void,
): ColunaTabela<ItemSemResposta>[] => [
    semResposta.accessor((row) => row.cliente.name, {
        id: 'cliente',
        header: 'Cliente',
        cell: ({ row: { original } }) => (
            <ClienteCelula name={original.cliente.name}>
                <LinkButton onClick={() => onOpenCliente(original.cliente.id)}>
                    {original.cliente.name}
                </LinkButton>
            </ClienteCelula>
        ),
    }),
    semResposta.accessor((row) => row.cliente.phone ?? '', {
        id: 'telefone',
        header: 'Telefone',
        enableSorting: false,
        cell: ({ row }) => formatOptionalPhone(row.original.cliente.phone, 'Sem telefone'),
    }),
    semResposta.accessor((row) => row.cliente.channel ?? '', {
        id: 'canal',
        header: 'Canal',
        cell: ({ row }) => <CanalChip channel={row.original.cliente.channel} />,
    }),
    semResposta.accessor((row) => new Date(row.lastProposalAt).getTime(), {
        id: 'espera',
        header: 'Esperando desde',
        cell: ({ row }) => <EsperaChip since={row.original.lastProposalAt} now={now} />,
    }),
];

const comparacao = criarColunas<LinhaComparacao>();
export const COLUNAS_COMPARACAO: ColunaTabela<LinhaComparacao>[] = [
    comparacao.accessor('label', { header: 'Medida', enableSorting: false }),
    comparacao.accessor('atual', { header: 'Este período', enableSorting: false, meta: { align: 'right' } }),
    comparacao.accessor('anterior', {
        header: 'Período anterior',
        enableSorting: false,
        meta: { align: 'right' },
    }),
    comparacao.accessor('variacao', {
        header: 'Variação',
        enableSorting: false,
        meta: { align: 'right' },
        cell: ({ getValue, row }) => <Variacao $tone={row.original.tom}>{getValue()}</Variacao>,
    }),
];

import type { IndicadoresOperacionais, ItemSemResposta } from '../../utils/relatorios';
import { formatOptionalPhone } from '../../utils/telefone';
import { CanalChip, ClienteCelula, EsperaChip, MedidorTaxa } from './CelulasTabela';
import { LinkButton } from './CelulasTabela.styles';
import type { TableColumn } from './TabelaRelatorio';

type LinhaCanal = IndicadoresOperacionais['channels'][number];
type LinhaTipoMensagem = IndicadoresOperacionais['messageTypes'][number];

const colunasDeTaxa = <
    Row extends { sent: number; responded: number; rate: number },
>(): TableColumn<Row>[] => [
    {
        label: 'Responderam',
        render: ({ sent, responded }) => `${responded} de ${sent}`,
        align: 'right',
    },
    { label: 'Taxa', render: ({ rate }) => <MedidorTaxa rate={rate} />, align: 'right' },
];

export const COLUNAS_CANAL: TableColumn<LinhaCanal>[] = [
    { label: 'Canal', render: ({ channel }) => <CanalChip channel={channel} /> },
    ...colunasDeTaxa<LinhaCanal>(),
];

export const COLUNAS_TIPO_MENSAGEM: TableColumn<LinhaTipoMensagem>[] = [
    { label: 'Tipo', render: ({ name }) => name },
    ...colunasDeTaxa<LinhaTipoMensagem>(),
];

export const buildColunasSemResposta = (
    now: Date,
    onOpenCliente: (id: string) => void,
): TableColumn<ItemSemResposta>[] => [
    {
        label: 'Cliente',
        render: ({ cliente }) => (
            <ClienteCelula name={cliente.name}>
                <LinkButton onClick={() => onOpenCliente(cliente.id)}>{cliente.name}</LinkButton>
            </ClienteCelula>
        ),
    },
    { label: 'Telefone', render: ({ cliente }) => formatOptionalPhone(cliente.phone, 'Sem telefone') },
    { label: 'Canal', render: ({ cliente }) => <CanalChip channel={cliente.channel} /> },
    {
        label: 'Esperando desde',
        render: ({ lastProposalAt }) => <EsperaChip since={lastProposalAt} now={now} />,
    },
];

import { useMemo, useState } from 'react';
import {
    Clock3,
    Flame,
    MessageSquareReply,
    PieChart,
    Send,
    TrendingUp,
    UserCheck,
    Users,
} from 'lucide-react';
import { theme } from '../../styles/theme';
import type { Cliente } from '../../types/cliente';
import { describePeriod, getPresetRange, toInputDate, type PeriodoRelatorio } from '../../utils/relatorios';
import { Chart } from '../graficos/Chart';
import { ModeToggle, type SeriesMode } from '../graficos/ModeToggle';
import { BarraSegmentada } from '../graficos/BarraSegmentada';
import { BarrasHorizontais } from '../graficos/BarrasHorizontais';
import { CartaoRelatorio } from '../relatorios/CartaoRelatorio';
import {
    buildColunasSemResposta,
    COLUNAS_CANAL,
    COLUNAS_TIPO_MENSAGEM,
} from '../relatorios/colunasRelatorio';
import { ExportCsvButton } from '../relatorios/ExportCsvButton';
import { FiltroPeriodo, type CustomRange } from '../relatorios/FiltroPeriodo';
import { IndicadoresRelatorio } from '../relatorios/IndicadoresRelatorio';
import { MapaRespostas } from '../graficos/MapaRespostas';
import { Ranking } from '../graficos/Ranking';
import { TabelaRelatorio } from '../relatorios/TabelaRelatorio';
import { useRelatorio } from '../../hooks/useRelatorio';
import { Grid, Stack, Toolbar, Wide } from './RelatoriosPage.styles';

interface RelatoriosPageProps {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
}

const MAX_NOT_RESPONDED_ROWS = 20;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const RelatoriosPage = ({ clientes, onOpenCliente }: RelatoriosPageProps) => {
    const [period, setPeriod] = useState<PeriodoRelatorio>('30d');
    const [mode, setMode] = useState<SeriesMode>('acumulado');
    const [now] = useState(() => new Date());
    const [custom, setCustom] = useState<CustomRange>(() => {
        const { start, end } = getPresetRange('30d', clientes);
        return { start: toInputDate(start), end: toInputDate(end) };
    });

    const { range, summary, previousSummary, insights, notResponded, line, canais, respostas } = useRelatorio(
        clientes,
        period,
        custom,
        mode,
    );
    const label = describePeriod(period, range);
    const colunasSemResposta = useMemo(
        () => buildColunasSemResposta(now, onOpenCliente),
        [now, onOpenCliente],
    );

    return (
        <>
            <Toolbar as="div" role="group" aria-label="Período do relatório">
                <FiltroPeriodo
                    period={period}
                    custom={custom}
                    onPeriodChange={setPeriod}
                    onCustomChange={setCustom}
                />
                <ExportCsvButton clientes={clientes} range={range} />
            </Toolbar>

            <IndicadoresRelatorio summary={summary} previousSummary={previousSummary} periodLabel={label} />

            <Grid>
                <Wide>
                    <CartaoRelatorio
                        id="report-evolution"
                        title={mode === 'acumulado' ? 'Evolução acumulada' : 'Evolução por dia'}
                        subtitle={capitalize(label)}
                        icon={TrendingUp}
                        action={<ModeToggle value={mode} onChange={setMode} />}
                    >
                        <Chart
                            option={line}
                            height={300}
                            ariaLabel={`Evolução por dia, ${label}: ${summary.novosClientes} clientes, ${summary.proposalsSent} propostas.`}
                        />
                    </CartaoRelatorio>
                </Wide>

                <CartaoRelatorio
                    id="report-channels"
                    title="Canais de contato"
                    subtitle="Como cada cliente foi abordado"
                    icon={PieChart}
                    isEmpty={canais.every(({ value }) => value === 0)}
                    emptyMessage="Nenhum contato neste período."
                >
                    <BarraSegmentada segmentos={canais} totalLabel="clientes abordados" />
                </CartaoRelatorio>

                <CartaoRelatorio
                    id="report-responses"
                    title="Respostas dos clientes"
                    subtitle={`Taxa de resposta: ${summary.responseRate}%`}
                    icon={MessageSquareReply}
                >
                    <BarrasHorizontais barras={respostas} titulo="Respostas dos clientes" />
                </CartaoRelatorio>

                <CartaoRelatorio
                    id="report-channel-conversion"
                    title="Conversão por canal"
                    icon={MessageSquareReply}
                    isEmpty={insights.channels.length === 0}
                    emptyMessage="Não há propostas neste período."
                >
                    <TabelaRelatorio
                        columns={COLUNAS_CANAL}
                        rows={insights.channels}
                        rowKey={({ channel }) => channel}
                    />
                </CartaoRelatorio>

                <CartaoRelatorio
                    id="report-message-type"
                    title="Resultados por tipo de mensagem"
                    icon={Send}
                    isEmpty={insights.messageTypes.length === 0}
                    emptyMessage="Não há mensagens enviadas neste período."
                >
                    <TabelaRelatorio
                        columns={COLUNAS_TIPO_MENSAGEM}
                        rows={insights.messageTypes}
                        rowKey={({ name }) => name}
                    />
                </CartaoRelatorio>

                <CartaoRelatorio
                    id="report-patterns"
                    title="Quando os clientes respondem"
                    subtitle="Dia da semana e horário das respostas"
                    icon={Flame}
                >
                    <MapaRespostas mapa={insights.responseHeatmap} />
                </CartaoRelatorio>

                <Stack>
                    <CartaoRelatorio
                        id="report-specialists"
                        title="Encaminhamentos por especialista"
                        icon={UserCheck}
                        tone="dark"
                        isEmpty={insights.specialists.length === 0}
                        emptyMessage="Nenhum encaminhamento neste período."
                    >
                        <Ranking
                            itens={insights.specialists.map(({ name, forwarded }) => ({
                                name,
                                value: forwarded,
                            }))}
                            unidade={['cliente', 'clientes']}
                            cor={theme.chart.respostas}
                        />
                    </CartaoRelatorio>

                    <CartaoRelatorio
                        id="report-responsibles"
                        title="Clientes por responsável"
                        icon={Users}
                        tone="dark"
                        isEmpty={insights.responsibles.length === 0}
                        emptyMessage="Não há propostas neste período."
                    >
                        <Ranking
                            itens={insights.responsibles.map(({ name, clientes: value }) => ({
                                name,
                                value,
                            }))}
                            unidade={['proposta', 'propostas']}
                            cor={theme.chart.clientes}
                        />
                    </CartaoRelatorio>
                </Stack>

                <Wide>
                    <CartaoRelatorio
                        id="report-pending"
                        title="Clientes que não responderam"
                        subtitle="Mais antigos primeiro"
                        icon={Clock3}
                        tone="dark"
                        isEmpty={notResponded.length === 0}
                        emptyMessage="Ninguém aguardando resposta neste período."
                    >
                        <TabelaRelatorio
                            columns={colunasSemResposta}
                            rows={notResponded.slice(0, MAX_NOT_RESPONDED_ROWS)}
                            rowKey={({ cliente }) => cliente.id}
                        />
                    </CartaoRelatorio>
                </Wide>
            </Grid>
        </>
    );
};

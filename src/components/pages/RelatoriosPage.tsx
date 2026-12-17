import { useMemo, useState } from 'react';
import {
    ArrowLeftRight,
    Clock3,
    Flame,
    Filter,
    MessageSquareReply,
    PieChart,
    Send,
    TrendingUp,
    UserCheck,
    Users,
} from 'lucide-react';
import { theme } from '../../styles/theme';
import type { Cliente } from '../../types/cliente';
import {
    compararResumos,
    describePeriod,
    getPresetRange,
    toInputDate,
    type PeriodoRelatorio,
} from '../../utils/relatorios';
import { VisaoEvolucao } from '../graficos/VisaoEvolucao';
import { ModeToggle, type SeriesMode } from '../graficos/ModeToggle';
import { BarraSegmentada } from '../graficos/BarraSegmentada';
import { BarrasHorizontais } from '../graficos/BarrasHorizontais';
import { CartaoRelatorio } from '../relatorios/CartaoRelatorio';
import {
    buildColunasSemResposta,
    COLUNAS_CANAL,
    COLUNAS_COMPARACAO,
    COLUNAS_TIPO_MENSAGEM,
} from '../relatorios/colunasRelatorio';
import { ExportarRelatorio } from '../relatorios/ExportarRelatorio';
import { FiltroPeriodo, type CustomRange } from '../relatorios/FiltroPeriodo';
import { IndicadoresRelatorio } from '../relatorios/IndicadoresRelatorio';
import { MapaRespostas } from '../graficos/MapaRespostas';
import { Ranking } from '../graficos/Ranking';
import { TabelaRelatorio } from '../relatorios/TabelaRelatorio';
import { useRelatorio } from '../../hooks/useRelatorio';
import { Grid, PeriodoImpresso, Stack, Toolbar, Wide } from './RelatoriosPage.styles';
import { FunilRelatorio } from '../relatorios/FunilRelatorio';
import { capitalize } from '../../utils/format';

interface RelatoriosPageProps {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
}

const NOT_RESPONDED_PAGE_SIZE = 10;

export const RelatoriosPage = ({ clientes, onOpenCliente }: RelatoriosPageProps) => {
    const [period, setPeriod] = useState<PeriodoRelatorio>('30d');
    const [mode, setMode] = useState<SeriesMode>('acumulado');
    const [now] = useState(() => new Date());
    const [custom, setCustom] = useState<CustomRange>(() => {
        const { start, end } = getPresetRange('30d', clientes);
        return { start: toInputDate(start), end: toInputDate(end) };
    });

    const {
        range,
        summary,
        previousSummary,
        insights,
        notResponded,
        line,
        evolutionRows,
        canais,
        respostas,
    } = useRelatorio(clientes, period, custom, mode);
    const label = describePeriod(period, range);
    const comparacao = useMemo(
        () => (previousSummary ? compararResumos(summary, previousSummary) : undefined),
        [summary, previousSummary],
    );
    const colunasSemResposta = useMemo(
        () => buildColunasSemResposta(now, onOpenCliente),
        [now, onOpenCliente],
    );

    return (
        <>
            <Toolbar as="div" role="group" aria-label="Período do relatório" data-sem-impressao>
                <FiltroPeriodo
                    period={period}
                    custom={custom}
                    onPeriodChange={setPeriod}
                    onCustomChange={setCustom}
                />
                <ExportarRelatorio
                    clientes={clientes}
                    range={range}
                    periodo={label}
                    resumo={summary}
                    comparacao={comparacao}
                />
            </Toolbar>

            <PeriodoImpresso>
                Período: {capitalize(label)} ({range.start.toLocaleDateString('pt-BR')} a{' '}
                {range.end.toLocaleDateString('pt-BR')})
            </PeriodoImpresso>

            <IndicadoresRelatorio summary={summary} previousSummary={previousSummary} periodLabel={label} />

            <Grid>
                <CartaoRelatorio
                    id="report-funnel"
                    title="Funil de relacionamento"
                    subtitle="Clientes únicos com proposta no período"
                    icon={Filter}
                >
                    <FunilRelatorio summary={summary} />
                </CartaoRelatorio>
                <div style={{ minWidth: 0 }}>
                    <CartaoRelatorio
                        id="report-evolution"
                        title={mode === 'acumulado' ? 'Evolução acumulada' : 'Evolução por dia'}
                        subtitle={capitalize(label)}
                        icon={TrendingUp}
                        action={<ModeToggle value={mode} onChange={setMode} />}
                    >
                        <VisaoEvolucao
                            key={`${period}-${custom.start}-${custom.end}-${mode}`}
                            rows={evolutionRows}
                            option={line}
                            height={300}
                            ariaLabel={`Evolução por dia, ${label}: ${summary.novosClientes} clientes, ${summary.proposalsSent} propostas.`}
                        />
                    </CartaoRelatorio>
                </div>

                {comparacao && (
                    <Wide>
                        <CartaoRelatorio
                            id="report-comparison"
                            title="Comparação com o período anterior"
                            subtitle="Mesmo número de dias, logo antes do período escolhido"
                            icon={ArrowLeftRight}
                        >
                            <TabelaRelatorio
                                columns={COLUNAS_COMPARACAO}
                                rows={comparacao}
                                rowKey={({ label: medida }) => medida}
                            />
                        </CartaoRelatorio>
                    </Wide>
                )}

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
                            rows={notResponded}
                            rowKey={({ cliente }) => cliente.id}
                            pageSize={NOT_RESPONDED_PAGE_SIZE}
                            itemLabel="clientes"
                        />
                    </CartaoRelatorio>
                </Wide>
            </Grid>
        </>
    );
};

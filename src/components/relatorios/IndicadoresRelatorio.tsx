import { Clock3, Hourglass, MessageSquareReply, PhoneCall, Send, Users, type LucideIcon } from 'lucide-react';
import { descreverEspera, type ResumoRelatorio } from '../../utils/relatorios';
import { Kpi, KpiGrid, type KpiTone } from './IndicadoresRelatorio.styles';

interface IndicadoresRelatorioProps {
    summary: ResumoRelatorio;
    previousSummary?: ResumoRelatorio;
    periodLabel: string;
}

interface KpiItem {
    label: string;
    value: number | string;
    icon: LucideIcon;
    tone: KpiTone;
    note?: string;
}

const withSign = (value: number) => `${value > 0 ? '+' : ''}${value}`;

const describeChange = (current: number, previous?: number) =>
    previous === undefined ? undefined : `${withSign(current - previous)} vs período anterior`;

const describeResponseRate = (summary: ResumoRelatorio, previousSummary?: ResumoRelatorio) => {
    const rate = `${summary.responseRate}% de resposta`;
    if (!previousSummary) return rate;
    return `${rate} · ${withSign(summary.responseRate - previousSummary.responseRate)} p.p. vs anterior`;
};

const buildKpis = (summary: ResumoRelatorio, previous?: ResumoRelatorio): KpiItem[] => [
    {
        label: 'Clientes cadastrados',
        value: summary.novosClientes,
        icon: Users,
        tone: 'blue',
        note: describeChange(summary.novosClientes, previous?.novosClientes),
    },
    {
        label: 'Propostas enviadas',
        value: summary.proposalsSent,
        icon: Send,
        tone: 'purple',
        note: describeChange(summary.proposalsSent, previous?.proposalsSent),
    },
    {
        label: 'Contatos realizados',
        value: summary.contatosRealizados,
        icon: PhoneCall,
        tone: 'blue',
        note: [
            summary.ligacoes > 0 && `${summary.ligacoes} ${summary.ligacoes === 1 ? 'ligação' : 'ligações'}`,
            describeChange(summary.contatosRealizados, previous?.contatosRealizados),
        ]
            .filter(Boolean)
            .join(' · '),
    },
    {
        label: 'Responderam',
        value: summary.responded,
        icon: MessageSquareReply,
        tone: 'green',
        note: describeResponseRate(summary, previous),
    },
    {
        label: 'Não responderam',
        value: summary.notResponded,
        icon: Clock3,
        tone: 'amber',
        note: describeChange(summary.notResponded, previous?.notResponded),
    },
    {
        label: 'Tempo médio de resposta',
        value: descreverEspera(summary.tempoMedioResposta),
        icon: Hourglass,
        tone: 'purple',
        note:
            summary.tempoMedioResposta === undefined
                ? 'Sem respostas no período'
                : previous?.tempoMedioResposta !== undefined
                  ? `${descreverEspera(previous.tempoMedioResposta)} no período anterior`
                  : 'Da última mensagem até a resposta',
    },
];

export const IndicadoresRelatorio = ({
    summary,
    previousSummary,
    periodLabel,
}: IndicadoresRelatorioProps) => (
    <KpiGrid aria-label={`Indicadores: ${periodLabel}`}>
        {buildKpis(summary, previousSummary).map(({ label, value, icon: Icon, tone, note }) => (
            <Kpi key={label} $tone={tone}>
                <i aria-hidden="true">
                    <Icon size={22} />
                </i>
                <div>
                    <strong>{typeof value === 'number' ? value.toLocaleString('pt-BR') : value}</strong>
                    <span>{label}</span>
                    {note && <small>{note}</small>}
                </div>
            </Kpi>
        ))}
    </KpiGrid>
);

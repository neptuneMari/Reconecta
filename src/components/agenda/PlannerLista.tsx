import { useMemo, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { CANAL_RETORNO_LABEL, fromChaveDia, type ChaveDia } from '../../utils/agenda';
import {
    historicoNoPeriodo,
    horarioDaTarefa,
    situacaoDaTarefa,
    tarefasNoPeriodo,
    tomDaTarefa,
    type PeriodoLista,
    type RetornoEncerrado,
    type Tarefa,
    type Tom,
} from '../../utils/planner';
import { Button } from '../ui/Button';
import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas, type ColunaTabela } from '../ui/tabela';
import type { AcoesTarefa } from './ItensPlanner';
import { MenuTarefa } from './PainelDoDia';
import { Calendario, EmptyAction, Swatch, ViewOption, Views } from './Planner.styles';
import { BarraLista, Cliente, DiaBotao, Observacao, Selo, Vazia } from './PlannerLista.styles';
import { formatClock } from '../../utils/format';

const POR_PAGINA = 15;

type Modo = 'proximos' | 'historico';

const PERIODOS: { id: PeriodoLista; label: string }[] = [
    { id: 7, label: '7 dias' },
    { id: 30, label: '30 dias' },
    { id: 'todos', label: 'Tudo' },
];

const formatarDia = (day: ChaveDia) =>
    fromChaveDia(day).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });

interface PlannerListaProps extends AcoesTarefa {
    today: ChaveDia;
    tarefas: Tarefa[];
    historico: RetornoEncerrado[];
    onOpenDay: (day: ChaveDia) => void;
    onCreate: () => void;
}

const coluna = criarColunas<Tarefa>();

const buildColunas = (
    today: ChaveDia,
    onOpenDay: (day: ChaveDia) => void,
    acoes: AcoesTarefa,
): ColunaTabela<Tarefa>[] => [
    coluna.accessor('dia', {
        header: 'Data',
        sortFn: 'text',
        cell: ({ getValue }) => {
            const day = getValue();
            const date = fromChaveDia(day);
            return (
                <DiaBotao type="button" onClick={() => onOpenDay(day)} $today={day === today}>
                    {day === today
                        ? 'Hoje'
                        : date.toLocaleDateString('pt-BR', {
                              weekday: 'short',
                              day: '2-digit',
                              month: 'short',
                          })}
                </DiaBotao>
            );
        },
    }),
    coluna.accessor((tarefa) => horarioDaTarefa(tarefa)?.start ?? Number.MAX_SAFE_INTEGER, {
        id: 'horario',
        header: 'Horário',
        sortFn: 'basic',
        cell: ({ getValue }) => {
            const start = getValue<number>();
            return start === Number.MAX_SAFE_INTEGER ? '—' : formatClock(start);
        },
    }),
    coluna.accessor((tarefa) => tarefa.cliente.name, {
        id: 'cliente',
        header: 'Cliente',
        sortFn: 'text',
        cell: ({ row: { original } }) => (
            <Cliente type="button" onClick={() => acoes.onOpenCliente(original.cliente.id)}>
                {original.cliente.name}
            </Cliente>
        ),
    }),
    coluna.accessor((tarefa) => situacaoDaTarefa(tarefa, today), {
        id: 'tipo',
        header: 'Situação',
        sortFn: 'text',
        cell: ({ getValue, row }) => {
            const tom: Tom = tomDaTarefa(row.original, today);
            return (
                <Selo $tone={tom}>
                    <Swatch $tone={tom} aria-hidden="true" />
                    {getValue<string>()}
                </Selo>
            );
        },
    }),
    coluna.accessor((tarefa) => tarefa.cliente.followUpChannel ?? '', {
        id: 'canal',
        header: 'Canal',
        sortFn: 'text',
        cell: ({ row }) => {
            const canal = row.original.cliente.followUpChannel;
            return canal ? CANAL_RETORNO_LABEL[canal] : '—';
        },
    }),
    coluna.accessor((tarefa) => tarefa.cliente.followUpNote ?? '', {
        id: 'observacao',
        header: 'Observação',
        enableSorting: false,
        cell: ({ getValue }) => (
            <Observacao title={getValue<string>()}>{getValue<string>() || '—'}</Observacao>
        ),
    }),
    coluna.display({
        id: 'acoes',
        header: () => <span className="sr-only">Ações</span>,
        meta: { align: 'right', width: '56px' },
        cell: ({ row }) => <MenuTarefa tarefa={row.original} acoes={acoes} />,
    }),
];

const colunaHistorico = criarColunas<RetornoEncerrado>();

const buildColunasHistorico = (
    onOpenDay: (day: ChaveDia) => void,
    onOpenCliente: (id: string) => void,
): ColunaTabela<RetornoEncerrado>[] => [
    colunaHistorico.accessor(({ registro }) => registro.date, {
        id: 'dia',
        header: 'Data',
        sortFn: 'text',
        cell: ({ getValue }) => (
            <DiaBotao type="button" onClick={() => onOpenDay(getValue<string>())} $today={false}>
                {formatarDia(getValue<string>())}
            </DiaBotao>
        ),
    }),
    colunaHistorico.accessor(({ registro }) => registro.time ?? '', {
        id: 'horario',
        header: 'Horário',
        sortFn: 'text',
        cell: ({ getValue }) => getValue<string>() || '—',
    }),
    colunaHistorico.accessor(({ cliente }) => cliente.name, {
        id: 'cliente',
        header: 'Cliente',
        sortFn: 'text',
        cell: ({ row: { original } }) => (
            <Cliente type="button" onClick={() => onOpenCliente(original.cliente.id)}>
                {original.cliente.name}
            </Cliente>
        ),
    }),
    colunaHistorico.accessor(({ registro }) => registro.situacao, {
        id: 'situacao',
        header: 'Situação',
        sortFn: 'text',
        cell: ({ row: { original } }) => {
            const { situacao, confirmado } = original.registro;
            const tom = situacao === 'concluido' ? 'feito' : 'cancelado';
            return (
                <Selo $tone={tom}>
                    {tom === 'feito' && <Swatch $tone="feito" aria-hidden="true" />}
                    {situacao === 'concluido' ? 'Feito' : 'Cancelado'}
                    {confirmado && ' · confirmado'}
                </Selo>
            );
        },
    }),
    colunaHistorico.accessor(({ registro }) => registro.channel ?? '', {
        id: 'canal',
        header: 'Canal',
        sortFn: 'text',
        cell: ({ row }) => {
            const canal = row.original.registro.channel;
            return canal ? CANAL_RETORNO_LABEL[canal] : '—';
        },
    }),
    colunaHistorico.accessor(({ registro }) => registro.note ?? '', {
        id: 'observacao',
        header: 'Observação',
        enableSorting: false,
        cell: ({ getValue }) => (
            <Observacao title={getValue<string>()}>{getValue<string>() || '—'}</Observacao>
        ),
    }),
];

export const PlannerLista = ({
    today,
    tarefas,
    historico,
    onOpenDay,
    onCreate,
    ...acoes
}: PlannerListaProps) => {
    const [modo, setModo] = useState<Modo>('proximos');
    const [periodo, setPeriodo] = useState<PeriodoLista>('todos');
    const { onOpenCliente, onContact, onReschedule, onPostpone, onConfirm, onCancel } = acoes;
    const columns = useMemo(
        () =>
            buildColunas(today, onOpenDay, {
                onOpenCliente,
                onContact,
                onReschedule,
                onPostpone,
                onConfirm,
                onCancel,
            }),
        [today, onOpenDay, onOpenCliente, onContact, onReschedule, onPostpone, onConfirm, onCancel],
    );
    const colunasHistorico = useMemo(
        () => buildColunasHistorico(onOpenDay, onOpenCliente),
        [onOpenDay, onOpenCliente],
    );
    const proximos = useMemo(() => tarefasNoPeriodo(tarefas, periodo, today), [tarefas, periodo, today]);
    const encerrados = useMemo(
        () => historicoNoPeriodo(historico, periodo, today),
        [historico, periodo, today],
    );

    const barra = (
        <BarraLista>
            <Views role="group" aria-label="O que mostrar">
                <ViewOption
                    type="button"
                    $active={modo === 'proximos'}
                    aria-pressed={modo === 'proximos'}
                    onClick={() => setModo('proximos')}
                >
                    Próximos
                </ViewOption>
                <ViewOption
                    type="button"
                    $active={modo === 'historico'}
                    aria-pressed={modo === 'historico'}
                    onClick={() => setModo('historico')}
                >
                    Histórico
                </ViewOption>
            </Views>
            <span>
                <span id="periodo-lista">{modo === 'proximos' ? 'Até' : 'Últimos'}</span>
                <Views role="group" aria-labelledby="periodo-lista">
                    {PERIODOS.map(({ id, label }) => (
                        <ViewOption
                            key={id}
                            type="button"
                            $active={periodo === id}
                            aria-pressed={periodo === id}
                            onClick={() => setPeriodo(id)}
                        >
                            {label}
                        </ViewOption>
                    ))}
                </Views>
            </span>
        </BarraLista>
    );

    if (modo === 'historico')
        return (
            <Calendario aria-label="Histórico de retornos">
                {barra}
                {encerrados.length ? (
                    <TabelaDados
                        columns={colunasHistorico}
                        data={encerrados}
                        getRowId={({ registro }) => registro.id}
                        pageSize={POR_PAGINA}
                        itemLabel="retornos"
                    />
                ) : (
                    <Vazia>
                        Nenhum retorno encerrado nesse período. Quando um retorno é feito ou cancelado, ele
                        aparece aqui.
                    </Vazia>
                )}
            </Calendario>
        );

    if (!proximos.length)
        return (
            <Calendario>
                {barra}
                <EmptyAction style={{ padding: 20 }}>
                    <p>Nenhum retorno pela frente. Quando marcar um, ele aparece aqui.</p>
                    <Button onClick={onCreate}>
                        <CalendarPlus size={16} aria-hidden="true" />
                        Novo agendamento
                    </Button>
                </EmptyAction>
            </Calendario>
        );

    return (
        <Calendario aria-label="Lista de retornos">
            {barra}
            <TabelaDados
                columns={columns}
                data={proximos}
                getRowId={(tarefa) => `${tarefa.tipo}-${tarefa.cliente.id}`}
                pageSize={POR_PAGINA}
                itemLabel="retornos"
            />
        </Calendario>
    );
};

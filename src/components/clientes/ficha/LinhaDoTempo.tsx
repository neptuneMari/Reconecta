import { useMemo, useState } from 'react';
import { History, CheckCircle2 } from 'lucide-react';
import { useTarefasLocais } from '../../../hooks/useTarefasLocais';
import type { Cliente } from '../../../types/cliente';
import {
    agruparPorMes,
    combinaFiltro,
    contarPorFiltro,
    FILTROS_HISTORICO,
    type FiltroHistorico,
} from '../../../utils/relacionamento';
import { Card, CardHeader, IconTile } from '../../ui/Card';
import { EventIcon } from '../../ui/EventIcon';
import { EmptyState } from '../../ui/EmptyState';
import { Eventos, Filtro, Filtros, Mes } from './LinhaDoTempo.styles';

const hora = (iso: string) =>
    new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });

export const LinhaDoTempo = ({ cliente }: { cliente: Cliente }) => {
    const tarefas = useTarefasLocais();
    const concluidas = useMemo(
        () =>
            tarefas
                .filter((t) => t.client === cliente.id && t.done)
                .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')),
        [tarefas, cliente.id],
    );
    const [filtro, setFiltro] = useState<FiltroHistorico>('tudo');
    const contagem = useMemo(() => contarPorFiltro(cliente.history), [cliente.history]);
    const meses = useMemo(
        () => agruparPorMes(cliente.history.filter((evento) => combinaFiltro(evento, filtro))),
        [cliente.history, filtro],
    );

    return (
        <Card aria-labelledby="timeline-title">
            <CardHeader
                titleId="timeline-title"
                title="Histórico de relacionamento"
                subtitle="Mensagens, respostas, ligações e mudanças no cadastro"
                icon={
                    <IconTile $tone="soft">
                        <History size={22} aria-hidden="true" />
                    </IconTile>
                }
            />
            {concluidas.length > 0 && (
                <Mes aria-label="Tarefas concluídas vinculadas">
                    <h3>Tarefas concluídas · {concluidas.length}</h3>
                    <Eventos>
                        {concluidas.map((tarefa) => (
                            <li key={tarefa.id}>
                                <CheckCircle2 size={20} color="var(--success, #16a34a)" aria-hidden="true" />
                                <div>
                                    <strong>{tarefa.title}</strong>
                                    <small>Tarefa vinculada{tarefa.archived ? ' · Arquivada' : ''}</small>
                                </div>
                                <small>
                                    {tarefa.completedAt && /^\d{4}-\d{2}-\d{2}$/.test(tarefa.completedAt)
                                        ? tarefa.completedAt.split('-').reverse().join('/')
                                        : 'Sem data registrada'}
                                </small>
                            </li>
                        ))}
                    </Eventos>
                </Mes>
            )}
            <Filtros role="group" aria-label="Mostrar no histórico">
                {FILTROS_HISTORICO.map(({ id, label }) => (
                    <Filtro
                        key={id}
                        type="button"
                        $active={filtro === id}
                        aria-pressed={filtro === id}
                        disabled={id !== 'tudo' && contagem[id] === 0}
                        onClick={() => setFiltro(id)}
                    >
                        {label}
                        <small>{contagem[id]}</small>
                    </Filtro>
                ))}
            </Filtros>
            {meses.length === 0 ? (
                <EmptyState
                    icon={<History size={24} />}
                    title="Nenhum evento encontrado"
                    hint="Os atendimentos e alterações aparecerão aqui."
                />
            ) : (
                meses.map(({ mes, eventos }) => (
                    <Mes key={mes} aria-label={mes}>
                        <h3>{mes}</h3>
                        <Eventos>
                            {eventos.map(({ id, type, description, date, message, proposalTemplateName }) => (
                                <li key={id}>
                                    <EventIcon type={type} size={16} />
                                    <div>
                                        <strong>{description}</strong>
                                        {proposalTemplateName && (
                                            <small>Modelo: {proposalTemplateName}</small>
                                        )}
                                        {message && (
                                            <details>
                                                <summary>Ver mensagem enviada</summary>
                                                <pre>{message}</pre>
                                            </details>
                                        )}
                                    </div>
                                    <time dateTime={date}>{hora(date)}</time>
                                </li>
                            ))}
                        </Eventos>
                    </Mes>
                ))
            )}
        </Card>
    );
};

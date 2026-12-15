import { useMemo, useState } from 'react';
import { History } from 'lucide-react';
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
import { Eventos, Filtro, Filtros, Mes, Vazio } from './LinhaDoTempo.styles';

const hora = (iso: string) =>
    new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });

export const LinhaDoTempo = ({ cliente }: { cliente: Cliente }) => {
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
                <Vazio>Nada registrado ainda.</Vazio>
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

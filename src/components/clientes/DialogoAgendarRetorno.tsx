import { DateField } from '../ui/DateField';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CalendarCheck, CalendarPlus, Clock, MessageSquareText, Search } from 'lucide-react';
import { CANAIS_RETORNO, type Agendamento, type CanalRetorno, type Cliente } from '../../types/cliente';
import {
    agendamentoDoCliente,
    aplicarPrazo,
    buildLinkGoogleAgenda,
    CANAL_RETORNO_LABEL,
    type ChaveDia,
    descreverDistancia,
    descreverDuracao,
    descreverHorario,
    DURACAO_PADRAO,
    DURACOES,
    formatDia,
    getConflitos,
    getFeriado,
    horariosLivres,
    isFimDeSemana,
    OPCOES_PRAZO,
    podeAgendar,
    toChaveDia,
} from '../../utils/agenda';
import { Backdrop, Panel } from '../layout/DialogoBoasVindas.styles';
import { Button, ButtonRow } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { Chip, Chips, Muted } from './DetalheCliente.styles';
import {
    Alerta,
    Duracao,
    Escolhido,
    Linha,
    LinkAgenda,
    Resultados,
    Resumo,
} from './DialogoAgendarRetorno.styles';
import { normalizeText } from '../../utils/busca';

interface DialogoAgendarRetornoProps {
    cliente?: Cliente;
    clientes?: Cliente[];
    initialDate?: ChaveDia;
    initialTime?: string;
    allowNoDate?: boolean;
    onConfirm: (clienteId: string, agendamento: Agendamento | undefined) => void;
    onCancel: () => void;
}

export const DialogoAgendarRetorno = ({
    cliente: fixo,
    clientes = [],
    initialDate,
    initialTime,
    allowNoDate = false,
    onConfirm,
    onCancel,
}: DialogoAgendarRetornoProps) => {
    const [today] = useState(() => toChaveDia(new Date()));
    const [escolhido, setEscolhido] = useState<Cliente | undefined>(fixo);
    const [busca, setBusca] = useState('');
    const inicial = fixo && agendamentoDoCliente(fixo);
    const [date, setDate] = useState<ChaveDia>(
        initialDate ?? (inicial && inicial.date >= today ? inicial.date : ''),
    );
    const [time, setTime] = useState(initialTime ?? inicial?.time ?? '');
    const [minutes, setMinutes] = useState(inicial?.minutes ?? DURACAO_PADRAO);
    const [channel, setChannel] = useState<CanalRetorno | undefined>(inicial?.channel);
    const [note, setNote] = useState(inicial?.note ?? '');

    useEffect(() => {
        const root = document.getElementById('root');
        root?.setAttribute('inert', '');
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onCancel();
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            root?.removeAttribute('inert');
            window.removeEventListener('keydown', handleKey);
        };
    }, [onCancel]);

    const resultados = useMemo(() => {
        const termo = normalizeText(busca.trim());
        if (!termo) return [];
        const digits = termo.replace(/\D/g, '');
        return clientes
            .filter(podeAgendar)
            .filter(
                ({ name, email, phone }) =>
                    normalizeText(name).includes(termo) ||
                    Boolean(email?.toLowerCase().includes(termo)) ||
                    Boolean(digits && phone?.replace(/\D/g, '').includes(digits)),
            )
            .slice(0, 6);
    }, [busca, clientes]);

    const isPast = Boolean(date) && date < today;
    const agendamento: Agendamento | undefined =
        date && !isPast ? { date, note, time: time || undefined, minutes, channel } : undefined;
    const feriado = date ? getFeriado(date) : undefined;
    const conflitos = agendamento ? getConflitos(clientes, agendamento, escolhido?.id) : [];
    const horario = agendamento && descreverHorario(agendamento);
    const livres = useMemo(
        () => (date && !isPast ? horariosLivres(clientes, date, minutes, escolhido?.id) : []),
        [clientes, date, isPast, minutes, escolhido?.id],
    );
    const visiveis = livres
        .filter((value) => value.endsWith(':00') || !livres.includes(`${value.slice(0, 2)}:00`))
        .slice(0, 10);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (escolhido && agendamento) onConfirm(escolhido.id, agendamento);
    };

    return createPortal(
        <Backdrop
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onCancel();
            }}
        >
            <Panel
                role="dialog"
                aria-modal="true"
                aria-labelledby="schedule-title"
                onSubmit={handleSubmit}
                noValidate
            >
                <h2 id="schedule-title">
                    {escolhido ? `Quando falar de novo com ${escolhido.name}?` : 'Novo agendamento'}
                </h2>
                <p>Escolha quando falar com o cliente. No dia, o Reconecta avisa você.</p>

                {!fixo &&
                    (escolhido ? (
                        <Escolhido>
                            <div>
                                <strong>{escolhido.name}</strong>
                                <span>{escolhido.phone ?? escolhido.email}</span>
                            </div>
                            <Button $variant="ghost" onClick={() => setEscolhido(undefined)}>
                                Trocar
                            </Button>
                        </Escolhido>
                    ) : (
                        <div>
                            <TextField
                                label="Cliente"
                                icon={<Search size={18} />}
                                placeholder="Nome, telefone ou e-mail"
                                value={busca}
                                autoFocus
                                onChange={({ target }) => setBusca(target.value)}
                            />
                            {busca.trim() && (
                                <Resultados aria-label="Clientes encontrados">
                                    {resultados.length ? (
                                        resultados.map((item) => (
                                            <li key={item.id}>
                                                <button type="button" onClick={() => setEscolhido(item)}>
                                                    <strong>{item.name}</strong>
                                                    <span>{item.phone ?? item.email}</span>
                                                </button>
                                            </li>
                                        ))
                                    ) : (
                                        <li>
                                            <Muted>Nenhum cliente encontrado.</Muted>
                                        </li>
                                    )}
                                </Resultados>
                            )}
                        </div>
                    ))}

                <Chips role="group" aria-label="Prazos rápidos">
                    {OPCOES_PRAZO.map((opcao) => {
                        const value = aplicarPrazo(opcao);
                        return (
                            <Chip
                                key={opcao.id}
                                type="button"
                                $active={date === value}
                                aria-pressed={date === value}
                                onClick={() => setDate(value)}
                            >
                                {opcao.label}
                            </Chip>
                        );
                    })}
                </Chips>

                <Linha>
                    <DateField
                        label="Dia"
                        value={date}
                        min={today}
                        error={isPast ? 'Escolha hoje ou um dia que ainda não passou.' : undefined}
                        onChange={({ target }) => setDate(target.value)}
                    />
                    <TextField
                        label="Horário (opcional)"
                        type="time"
                        icon={<Clock size={18} />}
                        value={time}
                        step={300}
                        onChange={({ target }) => setTime(target.value)}
                    />
                </Linha>

                {date && !isPast && (
                    <Duracao>
                        <span id="free-label">Horários livres</span>
                        {livres.length ? (
                            <Chips role="group" aria-labelledby="free-label">
                                {visiveis.map((value) => (
                                    <Chip
                                        key={value}
                                        type="button"
                                        $active={time === value}
                                        aria-pressed={time === value}
                                        onClick={() => setTime(time === value ? '' : value)}
                                    >
                                        {value}
                                    </Chip>
                                ))}
                            </Chips>
                        ) : (
                            <Muted>Nenhum horário livre entre 9h e 18h nesse dia.</Muted>
                        )}
                    </Duracao>
                )}

                {time && (
                    <Duracao>
                        <span id="duration-label">Reservar</span>
                        <Chips role="group" aria-labelledby="duration-label">
                            {DURACOES.map((value) => (
                                <Chip
                                    key={value}
                                    type="button"
                                    $active={minutes === value}
                                    aria-pressed={minutes === value}
                                    onClick={() => setMinutes(value)}
                                >
                                    {descreverDuracao(value)}
                                </Chip>
                            ))}
                        </Chips>
                    </Duracao>
                )}

                <Duracao>
                    <span id="channel-label">Falar por</span>
                    <Chips role="group" aria-labelledby="channel-label">
                        {CANAIS_RETORNO.map((value) => (
                            <Chip
                                key={value}
                                type="button"
                                $active={channel === value}
                                aria-pressed={channel === value}
                                onClick={() => setChannel(channel === value ? undefined : value)}
                            >
                                {CANAL_RETORNO_LABEL[value]}
                            </Chip>
                        ))}
                    </Chips>
                </Duracao>

                <TextField
                    label="O que o cliente disse (opcional)"
                    icon={<MessageSquareText size={18} />}
                    placeholder="Ex.: quer depois das férias"
                    hint="Aparece de novo no aviso, para você lembrar o motivo."
                    value={note}
                    maxLength={140}
                    onChange={({ target }) => setNote(target.value)}
                />

                {agendamento && (feriado || isFimDeSemana(agendamento.date)) && (
                    <Alerta role="status">
                        <AlertTriangle size={16} aria-hidden="true" />
                        {feriado
                            ? `${formatDia(agendamento.date)} é feriado (${feriado}).`
                            : `${formatDia(agendamento.date)} cai num fim de semana.`}{' '}
                        Confira se o cliente atende nesse dia.
                    </Alerta>
                )}
                {conflitos.length > 0 && (
                    <Alerta role="status">
                        <AlertTriangle size={16} aria-hidden="true" />
                        Nesse horário você já marcou com {conflitos.map(({ name }) => name).join(', ')}.
                    </Alerta>
                )}

                {agendamento && escolhido && (
                    <Resumo role="status">
                        <CalendarCheck size={18} aria-hidden="true" />
                        <span>
                            Retorno em <strong>{formatDia(agendamento.date)}</strong>
                            {horario && (
                                <>
                                    , <strong>{horario}</strong>
                                </>
                            )}{' '}
                            ({descreverDistancia(agendamento.date)}).
                        </span>
                        <LinkAgenda
                            href={buildLinkGoogleAgenda(escolhido.name, agendamento)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <CalendarPlus size={16} aria-hidden="true" />
                            Adicionar à minha agenda
                        </LinkAgenda>
                    </Resumo>
                )}
                {agendamento && escolhido && (
                    <Muted>
                        O aviso do Reconecta só aparece com o site aberto. Na sua agenda (Google ou celular),
                        o lembrete toca mesmo com o site fechado.
                    </Muted>
                )}

                <ButtonRow>
                    <Button $variant="ghost" onClick={onCancel}>
                        Cancelar
                    </Button>
                    {!allowNoDate && inicial && (
                        <Button $variant="ghost" onClick={() => onConfirm(fixo.id, undefined)}>
                            Remover agendamento
                        </Button>
                    )}
                    {allowNoDate && escolhido && (
                        <Button $variant="secondary" onClick={() => onConfirm(escolhido.id, undefined)}>
                            Salvar sem data
                        </Button>
                    )}
                    <Button type="submit" disabled={!escolhido || !agendamento}>
                        <CalendarCheck size={18} aria-hidden="true" />
                        Agendar retorno
                    </Button>
                </ButtonRow>
            </Panel>
        </Backdrop>,
        document.body,
    );
};

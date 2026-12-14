import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CalendarClock, Hourglass, Sun } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useStoredState } from '../../hooks/useStoredState';
import { storageKey } from '../../services/storageNames';
import type { Cliente } from '../../types/cliente';
import { CANAL_RETORNO_LABEL, toChaveDia } from '../../utils/agenda';
import { getTarefas, horarioDaTarefa, resumirDia } from '../../utils/planner';
import { Backdrop, Panel } from '../layout/DialogoBoasVindas.styles';
import { Button, ButtonRow } from '../ui/Button';
import { Bloco, Horarios } from './ResumoDoDia.styles';

const pad = (value: number) => String(value).padStart(2, '0');

const lerDia = (saved: string | null): string => {
    try {
        const value: unknown = saved ? JSON.parse(saved) : '';
        return typeof value === 'string' ? value : '';
    } catch {
        return '';
    }
};

const capitalizar = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const saudacao = (now: Date) => {
    const hour = now.getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
};

const juntarNomes = (clientes: Cliente[], max = 3) => {
    const nomes = clientes.slice(0, max).map(({ name }) => name);
    const resto = clientes.length - nomes.length;
    return resto > 0
        ? `${nomes.join(', ')} e mais ${resto}`
        : nomes.join(', ').replace(/, ([^,]*)$/, ' e $1');
};

interface ResumoDoDiaProps {
    clientes: Cliente[];
    isLoaded: boolean;
    onOpenAgenda: () => void;
}

export const ResumoDoDia = ({ clientes, isLoaded, onOpenAgenda }: ResumoDoDiaProps) => {
    const { configuracoes } = useConfiguracoes();
    const [now] = useState(() => new Date());
    const today = toChaveDia(now);
    const [vistoEm, setVistoEm] = useStoredState(storageKey('resumo-do-dia'), lerDia);

    const resumo = useMemo(
        () => resumirDia(getTarefas(clientes, configuracoes.notifications, now), today),
        [clientes, configuracoes.notifications, now, today],
    );
    const total =
        resumo.comHorario.length +
        resumo.semHorario.length +
        resumo.atrasados.length +
        resumo.semResposta.length;
    // Só depois da janela de boas-vindas (quando ela já disse o nome) e com algo para fazer.
    const isOpen =
        isLoaded && vistoEm !== today && Boolean(configuracoes.company.senderName.trim()) && total > 0;

    useEffect(() => {
        const root = document.getElementById('root');
        if (!isOpen || !root) return;
        root.setAttribute('inert', '');
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setVistoEm(today);
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            root.removeAttribute('inert');
            window.removeEventListener('keydown', handleKey);
        };
    }, [isOpen, setVistoEm, today]);

    if (!isOpen) return null;

    const fechar = () => setVistoEm(today);
    const primeiroNome = configuracoes.company.senderName.trim().split(/\s+/)[0];
    const agendados = resumo.comHorario.length + resumo.semHorario.length;

    return createPortal(
        <Backdrop
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) fechar();
            }}
        >
            <Panel as="div" role="dialog" aria-modal="true" aria-labelledby="day-summary-title">
                <h2 id="day-summary-title">
                    <Sun size={22} aria-hidden="true" style={{ verticalAlign: '-4px', marginRight: 8 }} />
                    {saudacao(now)}, {primeiroNome}!
                </h2>
                <p>
                    {capitalizar(
                        now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }),
                    )}
                    . Veja o que tem para hoje.
                </p>

                {agendados > 0 && (
                    <Bloco $tom="agendado">
                        <CalendarClock size={18} aria-hidden="true" />
                        <div>
                            <strong>
                                {agendados === 1 ? '1 retorno agendado' : `${agendados} retornos agendados`}
                            </strong>
                            {resumo.comHorario.length > 0 && (
                                <Horarios>
                                    {resumo.comHorario.map((tarefa) => {
                                        const start = horarioDaTarefa(tarefa)?.start ?? 0;
                                        const canal = tarefa.cliente.followUpChannel;
                                        return (
                                            <li key={tarefa.cliente.id}>
                                                <time>
                                                    {pad(Math.floor(start / 60))}:{pad(start % 60)}
                                                </time>
                                                {tarefa.cliente.name}
                                                {canal && <small> · {CANAL_RETORNO_LABEL[canal]}</small>}
                                            </li>
                                        );
                                    })}
                                </Horarios>
                            )}
                            {resumo.semHorario.length > 0 && (
                                <span>
                                    {resumo.comHorario.length ? 'Sem horário: ' : ''}
                                    {juntarNomes(resumo.semHorario.map(({ cliente }) => cliente))}
                                </span>
                            )}
                        </div>
                    </Bloco>
                )}

                {resumo.atrasados.length > 0 && (
                    <Bloco $tom="atrasado">
                        <AlertTriangle size={18} aria-hidden="true" />
                        <div>
                            <strong>
                                {resumo.atrasados.length === 1
                                    ? '1 atrasado'
                                    : `${resumo.atrasados.length} atrasados`}
                            </strong>
                            <span>{juntarNomes(resumo.atrasados.map(({ cliente }) => cliente))}</span>
                        </div>
                    </Bloco>
                )}

                {resumo.semResposta.length > 0 && (
                    <Bloco $tom="previsto">
                        <Hourglass size={18} aria-hidden="true" />
                        <div>
                            <strong>
                                {resumo.semResposta.length === 1
                                    ? '1 cliente sem resposta'
                                    : `${resumo.semResposta.length} clientes sem resposta`}
                            </strong>
                            <span>O prazo de retorno já venceu. Vale mandar uma mensagem de novo.</span>
                        </div>
                    </Bloco>
                )}

                <ButtonRow>
                    <Button $variant="ghost" onClick={fechar}>
                        Agora não
                    </Button>
                    <Button
                        onClick={() => {
                            fechar();
                            onOpenAgenda();
                        }}
                    >
                        Ver o dia na agenda
                    </Button>
                </ButtonRow>
            </Panel>
        </Backdrop>,
        document.body,
    );
};

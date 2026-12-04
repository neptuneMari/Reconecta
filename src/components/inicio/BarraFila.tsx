import { CheckCircle2, ListOrdered, SkipForward, X } from 'lucide-react';
import type { TipoFila } from '../../hooks/useFilaContatos';
import { pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Bar, Actions, Progress } from './BarraFila.styles';

const QUEUE_LABELS: Record<TipoFila, { title: string; skippedNote: string }> = {
    pending: { title: 'Fila de pendentes', skippedNote: 'Os pulados continuam como Pendente.' },
    followUp: { title: 'Fila de retorno', skippedNote: 'Os pulados continuam aguardando resposta.' },
};

interface BarraFilaProps {
    kind: TipoFila;
    position: number;
    total: number;
    name: string;
    onSkip: () => void;
    onExit: () => void;
}

export const BarraFila = ({ kind, position, total, name, onSkip, onExit }: BarraFilaProps) => (
    <Bar role="status">
        <ListOrdered size={24} aria-hidden="true" />
        <p>
            <strong>
                {QUEUE_LABELS[kind].title} · cliente {position} de {total}
            </strong>
            <small>Agora: {name}</small>
        </p>
        <Progress
            role="progressbar"
            aria-label="Progresso da fila"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={position}
        >
            <span style={{ width: `${total ? (position / total) * 100 : 0}%` }} />
        </Progress>
        <Actions>
            <Button $variant="secondary" onClick={onSkip}>
                <SkipForward size={18} aria-hidden="true" />
                Pular este
            </Button>
            <Button $variant="ghost" onClick={onExit} style={{ color: 'inherit' }}>
                <X size={18} aria-hidden="true" />
                Sair da fila
            </Button>
        </Actions>
    </Bar>
);

interface BarraFilaConcluidaProps {
    kind: TipoFila;
    count: number;
    onClose: () => void;
}

export const BarraFilaConcluida = ({ kind, count, onClose }: BarraFilaConcluidaProps) => (
    <Bar $finished role="status">
        <CheckCircle2 size={24} aria-hidden="true" />
        <p>
            <strong>{QUEUE_LABELS[kind].title} concluída.</strong>
            <small>
                {pluralize(count, 'cliente passou', 'clientes passaram')} pela fila.{' '}
                {QUEUE_LABELS[kind].skippedNote}
            </small>
        </p>
        <Button $variant="ghost" onClick={onClose}>
            Fechar
        </Button>
    </Bar>
);

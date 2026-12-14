import { useMemo } from 'react';
import type { Cliente } from '../../types/cliente';
import type { FiltroClientes, FiltroResposta } from '../../utils/filtrosClientes';
import { Summary, SummaryItem } from './ResumoClientes.styles';

export type AtalhoResumo =
    { kind: 'status'; filter: FiltroClientes } | { kind: 'resposta'; filter: FiltroResposta };

interface SummaryEntry {
    label: string;
    atalho: AtalhoResumo;
    matches: (cliente: Cliente) => boolean;
}

const SUMMARY_ENTRIES: SummaryEntry[] = [
    {
        label: 'Pendentes',
        atalho: { kind: 'status', filter: 'Pendente' },
        matches: ({ status }) => status === 'Pendente',
    },
    {
        label: 'Aguardando resposta',
        atalho: { kind: 'resposta', filter: 'Aguardando resposta' },
        matches: ({ response }) => response === 'Aguardando resposta',
    },
    {
        label: 'Interessados',
        atalho: { kind: 'resposta', filter: 'Interessado' },
        matches: ({ response }) => response === 'Interessado',
    },
    {
        label: 'Não interessados',
        atalho: { kind: 'resposta', filter: 'Não interessado' },
        matches: ({ response }) => response === 'Não interessado',
    },
];

interface ResumoClientesProps {
    clientes: Cliente[];
    statusFilter?: FiltroClientes;
    responseFilter?: FiltroResposta;
    onSelect?: (atalho: AtalhoResumo | undefined) => void;
}

export const ResumoClientes = ({ clientes, statusFilter, responseFilter, onSelect }: ResumoClientesProps) => {
    const totals = useMemo(
        () =>
            SUMMARY_ENTRIES.map(({ label, atalho, matches }) => ({
                label,
                atalho,
                total: clientes.filter(matches).length,
            })),
        [clientes],
    );

    return (
        <Summary aria-label="Resumo da lista">
            {totals.map(({ label, atalho, total }) => {
                const active =
                    atalho.kind === 'status'
                        ? statusFilter === atalho.filter && responseFilter === 'Todas'
                        : responseFilter === atalho.filter && statusFilter === 'Todos';
                return (
                    <SummaryItem
                        key={label}
                        type="button"
                        $active={active}
                        aria-pressed={active}
                        disabled={!onSelect}
                        onClick={() => onSelect?.(active ? undefined : atalho)}
                        title={active ? 'Mostrar todos' : `Mostrar só ${label.toLowerCase()}`}
                    >
                        <span>{label}</span>
                        <strong>{total}</strong>
                    </SummaryItem>
                );
            })}
        </Summary>
    );
};

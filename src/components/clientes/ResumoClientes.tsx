import { useMemo } from 'react';
import type { Cliente } from '../../types/cliente';
import { Summary, SummaryItem } from './ResumoClientes.styles';

interface SummaryEntry {
    label: string;
    matches: (cliente: Cliente) => boolean;
}

const SUMMARY_ENTRIES: SummaryEntry[] = [
    { label: 'Pendentes', matches: ({ status }) => status === 'Pendente' },
    { label: 'Aguardando resposta', matches: ({ response }) => response === 'Aguardando resposta' },
    { label: 'Interessados', matches: ({ response }) => response === 'Interessado' },
    { label: 'Não interessados', matches: ({ response }) => response === 'Não interessado' },
];

interface ResumoClientesProps {
    clientes: Cliente[];
}

export const ResumoClientes = ({ clientes }: ResumoClientesProps) => {
    const totals = useMemo(
        () =>
            SUMMARY_ENTRIES.map(({ label, matches }) => ({ label, total: clientes.filter(matches).length })),
        [clientes],
    );

    return (
        <Summary aria-label="Resumo da lista">
            {totals.map(({ label, total }) => (
                <SummaryItem key={label}>
                    <strong>{total}</strong>
                    <span>{label}</span>
                </SummaryItem>
            ))}
        </Summary>
    );
};

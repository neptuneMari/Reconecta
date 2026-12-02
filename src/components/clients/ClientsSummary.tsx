import { useMemo } from 'react';
import type { ContactRecord } from '../../types/contact';
import { Summary, SummaryItem } from './ClientsSummary.styles';

interface SummaryEntry {
    label: string;
    matches: (record: ContactRecord) => boolean;
}

const SUMMARY_ENTRIES: SummaryEntry[] = [
    { label: 'Pendentes', matches: ({ status }) => status === 'Pendente' },
    { label: 'Aguardando resposta', matches: ({ response }) => response === 'Aguardando resposta' },
    { label: 'Interessados', matches: ({ response }) => response === 'Interessado' },
    { label: 'Não interessados', matches: ({ response }) => response === 'Não interessado' },
];

interface ClientsSummaryProps {
    records: ContactRecord[];
}

export const ClientsSummary = ({ records }: ClientsSummaryProps) => {
    const totals = useMemo(
        () => SUMMARY_ENTRIES.map(({ label, matches }) => ({ label, total: records.filter(matches).length })),
        [records],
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

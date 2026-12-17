import type { Cliente } from '../../types/cliente';
import { getPresetRange, type PeriodPreset } from '../../utils/relatorios';

export type PeriodoDashboard = 'tudo' | '7d' | '30d' | '90d';
export function lerPeriodoDashboard(raw: string | null): PeriodoDashboard {
    try {
        const value: unknown = JSON.parse(raw ?? 'null');
        if (value === '7d' || value === '30d' || value === '90d') return value;
    } catch {
        /* preferência inválida */
    }
    return 'tudo';
}

// Coorte de clientes ativos no período, sem modificar seu histórico ou status.
export function clientesAtivosNoPeriodo(
    clientes: Cliente[],
    periodo: PeriodPreset,
    now = new Date(),
): Cliente[] {
    if (periodo === 'tudo') return clientes;
    const { start, end } = getPresetRange(periodo, clientes, now);
    const dentro = (date: string) => {
        const time = Date.parse(date);
        return time >= +start && time <= +end;
    };
    return clientes.filter(
        (cliente) => dentro(cliente.createdAt) || cliente.history.some((evento) => dentro(evento.date)),
    );
}

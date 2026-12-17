export const dashboardBlocks = [
    ['indicadores', 'Indicadores'],
    ['evolucao', 'Evolução dos contatos'],
    ['funil', 'Funil de atendimento'],
    ['atividades', 'Atividades recentes'],
    ['agenda', 'Próximos compromissos'],
    ['canais', 'Canais de contato'],
    ['tempo', 'Tempo economizado'],
] as const;
export type DashboardBlock = (typeof dashboardBlocks)[number][0];
export const dashboardKpis = [
    ['clientes', 'Clientes'],
    ['propostas', 'Propostas enviadas'],
    ['respostas', 'Respostas'],
    ['taxa', 'Taxa de resposta'],
    ['interessados', 'Interessados'],
] as const;
export type DashboardKpi = (typeof dashboardKpis)[number][0];
export type DashboardLayout = {
    order: DashboardBlock[];
    hidden: DashboardBlock[];
    hiddenKpis: DashboardKpi[];
};
export const defaultDashboardLayout = (): DashboardLayout => ({
    order: dashboardBlocks.map(([id]) => id),
    hidden: [],
    hiddenKpis: [],
});
export function parseDashboardLayout(saved: string | null): DashboardLayout {
    const defaults = defaultDashboardLayout();
    try {
        const data = JSON.parse(saved ?? 'null');
        const valid = (value: unknown): DashboardBlock[] =>
            Array.isArray(value) ? defaults.order.filter((id) => value.includes(id)) : [];
        const order = Array.isArray(data?.order)
            ? [
                  ...new Set<DashboardBlock>(
                      data.order.filter((id: DashboardBlock) => defaults.order.includes(id)),
                  ),
              ]
            : [];
        return {
            order: [...order, ...defaults.order.filter((id) => !order.includes(id))],
            hidden: valid(data?.hidden),
            hiddenKpis: dashboardKpis
                .map(([id]) => id)
                .filter((id) => Array.isArray(data?.hiddenKpis) && data.hiddenKpis.includes(id)),
        };
    } catch {
        return defaults;
    }
}

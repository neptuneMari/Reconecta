/** SVG leve para séries pequenas, sem criar uma instância ECharts por KPI. */
export function Sparkline({ data, color, label }: { data: number[]; color: string; label: string }) {
    if (data.length < 2 || !data.some((value) => value > 0)) return null;
    const max = Math.max(1, ...data);
    const points = data
        .map((value, index) => `${2 + (index * 96) / (data.length - 1)},${38 - (34 * value) / max}`)
        .join(' ');
    return (
        <svg viewBox="0 0 100 40" width="100%" height="44" role="img" aria-label={label}>
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
}

import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Figure, Total, Bar, Piece, Legend, Row, Swatch } from './BarraSegmentada.styles';

export interface Segmento {
    name: string;
    value: number;
    color: string;
    icon: LucideIcon;
}

interface BarraSegmentadaProps {
    segmentos: Segmento[];
    totalLabel: string;
}

const percent = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0);

export const BarraSegmentada = ({ segmentos, totalLabel }: BarraSegmentadaProps) => {
    const [destaque, setDestaque] = useState<string | null>(null);
    const total = segmentos.reduce((sum, { value }) => sum + value, 0);
    const visiveis = segmentos.filter(({ value }) => value > 0);
    const isDimmed = (name: string) => destaque !== null && destaque !== name;

    return (
        <Figure
            aria-label={`${total} ${totalLabel}: ${segmentos.map(({ name, value }) => `${name} ${value}`).join(', ')}.`}
            onMouseLeave={() => setDestaque(null)}
        >
            <Total>
                <strong>{total.toLocaleString('pt-BR')}</strong> {totalLabel}
            </Total>
            <Bar aria-hidden="true">
                {visiveis.map(({ name, value, color }) => (
                    <Piece
                        key={name}
                        title={`${name}: ${value} (${percent(value, total)}%)`}
                        style={{ flexGrow: value, background: color }}
                        $dimmed={isDimmed(name)}
                        onMouseEnter={() => setDestaque(name)}
                    />
                ))}
            </Bar>
            <Legend>
                {segmentos.map(({ name, value, color, icon: Icon }) => (
                    <Row key={name} $dimmed={isDimmed(name)} onMouseEnter={() => setDestaque(name)}>
                        <Swatch $color={color} aria-hidden="true" />
                        <Icon size={16} aria-hidden="true" />
                        <span>{name}</span>
                        <strong>{value}</strong>
                        <small>{percent(value, total)}%</small>
                    </Row>
                ))}
            </Legend>
        </Figure>
    );
};

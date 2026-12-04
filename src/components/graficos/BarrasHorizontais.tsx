import type { LucideIcon } from 'lucide-react';
import { List, Head, Track, Fill } from './BarrasHorizontais.styles';

interface BarrasHorizontaisProps {
    barras: Barra[];
    titulo: string;
}

export interface Barra {
    name: string;
    value: number;
    color: string;
    icon: LucideIcon;
}

export const BarrasHorizontais = ({ barras, titulo }: BarrasHorizontaisProps) => {
    const total = barras.reduce((sum, { value }) => sum + value, 0);

    return (
        <List aria-label={`${titulo}: ${barras.map(({ name, value }) => `${name} ${value}`).join(', ')}.`}>
            {barras.map(({ name, value, color, icon: Icon }) => {
                const share = total ? Math.round((value / total) * 100) : 0;

                return (
                    <li key={name}>
                        <Head>
                            <Icon size={16} aria-hidden="true" />
                            <span>{name}</span>
                            <strong>{value}</strong>
                            <small>{share}%</small>
                        </Head>
                        <Track aria-hidden="true">
                            {value > 0 && <Fill style={{ width: `${share}%`, background: color }} />}
                        </Track>
                    </li>
                );
            })}
        </List>
    );
};

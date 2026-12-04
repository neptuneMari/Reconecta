import { useMemo } from 'react';
import { ArrowDown, Filter } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { buildFunil } from '../../utils/indicadores';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Stages, Stage, Name, Track, Bar, Step } from './CartaoFunil.styles';

const WEAK_STEP = 40;

interface CartaoFunilProps {
    clientes: Cliente[];
}

export const CartaoFunil = ({ clientes }: CartaoFunilProps) => {
    const stages = useMemo(() => buildFunil(clientes), [clientes]);
    const top = stages[0].count || 1;

    return (
        <Card aria-labelledby="funnel-title">
            <CardHeader
                titleId="funnel-title"
                title="Funil"
                subtitle="Quantos passam de uma etapa para a seguinte"
                icon={
                    <IconTile>
                        <Filter size={22} aria-hidden="true" />
                    </IconTile>
                }
            />
            <Stages>
                {stages.map(({ label, hint, count, fromPrevious }) => (
                    <Stage key={label}>
                        {fromPrevious !== undefined && (
                            <Step $weak={fromPrevious < WEAK_STEP} aria-hidden="true">
                                <ArrowDown size={13} />
                                {fromPrevious}% avançaram
                            </Step>
                        )}
                        <Name>
                            <strong>{label}</strong>
                            <small>{hint}</small>
                        </Name>
                        <Track>
                            <Bar $width={(count / top) * 100} aria-hidden="true">
                                {count}
                            </Bar>
                        </Track>
                        <span className="sr-only">
                            {`${label}: ${count} clientes${fromPrevious === undefined ? '' : `, ${fromPrevious}% da etapa anterior`}`}
                        </span>
                    </Stage>
                ))}
            </Stages>
        </Card>
    );
};

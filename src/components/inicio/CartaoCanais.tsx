import { useMemo } from 'react';
import { Mail, MessageCircle, Phone, PieChart } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { buildResumo, getPresetRange } from '../../utils/relatorios';
import { theme } from '../../styles/theme';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { BarraSegmentada } from '../graficos/BarraSegmentada';

export const CartaoCanais = ({ clientes }: { clientes: Cliente[] }) => {
    const resumo = useMemo(() => buildResumo(clientes, getPresetRange('tudo', clientes)), [clientes]);
    return (
        <Card aria-labelledby="dashboard-canais">
            <CardHeader
                titleId="dashboard-canais"
                title="Canais de contato"
                subtitle="Histórico completo · clientes por canal"
                icon={
                    <IconTile>
                        <PieChart size={20} />
                    </IconTile>
                }
            />
            <BarraSegmentada
                totalLabel="clientes por canal"
                segmentos={[
                    {
                        name: 'WhatsApp',
                        value: resumo.byChannel.whatsapp,
                        color: theme.chart.whatsapp,
                        icon: MessageCircle,
                    },
                    { name: 'E-mail', value: resumo.byChannel.email, color: theme.chart.email, icon: Mail },
                ]}
            />
            <p>
                <Phone size={15} aria-hidden="true" /> {resumo.ligacoes} ligações registradas
            </p>
        </Card>
    );
};

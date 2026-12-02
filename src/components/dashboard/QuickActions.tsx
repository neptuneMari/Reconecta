import { BarChart3, FileSpreadsheet, Settings, UserPlus, Zap, type LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { Title, Grid, Action } from './QuickActions.styles';

export type QuickAction = 'cadastrar' | 'importar' | 'relatorios' | 'configuracoes';

interface QuickActionsProps {
    onAction: (action: QuickAction) => void;
}

const ACTIONS: { id: QuickAction; label: string; icon: LucideIcon; background: string; color: string }[] = [
    { id: 'cadastrar', label: 'Cadastrar cliente', icon: UserPlus, background: '#FDECEC', color: '#D7141A' },
    {
        id: 'importar',
        label: 'Importar planilha',
        icon: FileSpreadsheet,
        background: '#E8F5EE',
        color: '#1D6F42',
    },
    { id: 'relatorios', label: 'Ver relatórios', icon: BarChart3, background: '#ECEDF0', color: '#101114' },
    { id: 'configuracoes', label: 'Configurações', icon: Settings, background: '#F3F4F6', color: '#5E6370' },
];

export const QuickActions = ({ onAction }: QuickActionsProps) => (
    <Card aria-labelledby="quick-title">
        <Title id="quick-title">
            <Zap size={20} fill="currentColor" aria-hidden="true" />
            Ações rápidas
        </Title>
        <Grid>
            {ACTIONS.map(({ id, label, icon: Icon, background, color }) => (
                <Action key={id} $background={background} $color={color} onClick={() => onAction(id)}>
                    <Icon size={26} aria-hidden="true" />
                    {label}
                </Action>
            ))}
        </Grid>
    </Card>
);

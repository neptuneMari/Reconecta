import { Eye, UserPlus } from 'lucide-react';
import { enterDemo } from '../../services/demo';
import { Button } from '../ui/Button';
import { Actions, Banner, Content } from './AvisoSemClientes.styles';

interface AvisoSemClientesProps {
    onStart: () => void;
}

export const AvisoSemClientes = ({ onStart }: AvisoSemClientesProps) => (
    <Banner aria-labelledby="hero-title">
        <Content>
            <h1 id="hero-title">Nenhum cliente ainda</h1>
            <p>
                Cadastre o primeiro cliente em Minha operação ou importe uma lista em Planilhas. Quer ver como
                fica com dados? Abra a demonstração.
            </p>
        </Content>
        <Actions>
            <Button onClick={onStart}>
                <UserPlus size={18} aria-hidden="true" />
                Cadastrar cliente
            </Button>
            <Button $variant="secondary" onClick={enterDemo}>
                <Eye size={18} aria-hidden="true" />
                Ver demonstração
            </Button>
        </Actions>
    </Banner>
);

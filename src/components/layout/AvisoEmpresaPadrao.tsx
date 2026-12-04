import { Building2, Pencil } from 'lucide-react';
import { Button } from '../ui/Button';
import { Actions, Banner } from './AvisoBackup.styles';

interface AvisoEmpresaPadraoProps {
    name: string;
    onEditar: () => void;
}

export const AvisoEmpresaPadrao = ({ name, onEditar }: AvisoEmpresaPadraoProps) => (
    <Banner role="status">
        <Building2 size={24} aria-hidden="true" />
        <p>
            <strong>Suas mensagens estão saindo como “{name || 'sem nome de empresa'}”.</strong> Coloque o
            nome da sua empresa, e se quiser a razão social e o site, para aparecerem no WhatsApp e no e-mail.
        </p>
        <Actions>
            <Button onClick={onEditar}>
                <Pencil size={16} aria-hidden="true" />
                Trocar agora
            </Button>
        </Actions>
    </Banner>
);

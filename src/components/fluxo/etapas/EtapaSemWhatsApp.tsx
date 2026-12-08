import { ArrowLeft, Mail, UserX } from 'lucide-react';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { PainelFluxo } from './PainelFluxo';

interface EtapaSemWhatsAppProps {
    name: string;
    email: string;
    onUseEmail: () => void;
    onSkip: () => void;
    onBack: () => void;
}

export const EtapaSemWhatsApp = ({ name, email, onUseEmail, onSkip, onBack }: EtapaSemWhatsAppProps) => {
    const hasEmail = email !== '';
    const question = hasEmail
        ? `Deseja enviar a proposta para ${email}?`
        : `Deseja cadastrar um e-mail para ${name}?`;

    return (
        <PainelFluxo title="Este número não possui WhatsApp">
            <Notice $tone="warning" role="status">
                <p>
                    <strong>{question}</strong> A proposta vai por e-mail e o contato fica registrado.
                </p>
                {!hasEmail && <p>Sem e-mail, o cliente entra na lista “Para ligar” da página Clientes.</p>}
            </Notice>

            <ButtonRow>
                <Button $variant="ghost" onClick={onBack}>
                    <ArrowLeft size={18} aria-hidden="true" />
                    Voltar
                </Button>
                {!hasEmail && (
                    <Button $variant="secondary" onClick={onSkip}>
                        <UserX size={18} aria-hidden="true" />
                        Não, registrar sem contato
                    </Button>
                )}
                <Button $size="lg" onClick={onUseEmail} autoFocus>
                    <Mail size={20} aria-hidden="true" />
                    {hasEmail ? 'Sim, enviar por e-mail' : 'Sim, cadastrar e-mail'}
                </Button>
            </ButtonRow>
        </PainelFluxo>
    );
};

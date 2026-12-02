import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Mail, Send } from 'lucide-react';
import { FAILURE_REASONS, type FailureReason } from '../../../config';
import { useSettings } from '../../../context/useSettings';
import { isValidEmail, openEmailCompose, renderProposal } from '../../../utils/links';
import { FieldGroup, NativeSelect } from '../../settings/formStyles';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { StepCard } from '../../ui/StepCard';
import { TextField } from '../../ui/TextField';
import { FailureReasonPicker } from './FailureReasonPicker';

interface EmailStepProps {
    name: string;
    initialEmail?: string;
    isEmailOnly?: boolean;
    isOptedOut?: (email: string) => boolean;
    onSent: (email: string, proposalName: string) => void;
    onSkip: (reason: FailureReason) => void;
    onBack: () => void;
}

export const EmailStep = ({
    name,
    initialEmail,
    isEmailOnly = false,
    isOptedOut,
    onSent,
    onSkip,
    onBack,
}: EmailStepProps) => {
    const { settings, activeProposal } = useSettings();
    const [email, setEmail] = useState(initialEmail ?? '');
    const [proposalId, setProposalId] = useState(activeProposal.id);
    const [error, setError] = useState<string>();
    const [isOpened, setIsOpened] = useState(false);
    const [isSkipping, setIsSkipping] = useState(false);
    const [reason, setReason] = useState<FailureReason>(FAILURE_REASONS[0]);
    const [isBlocked, setIsBlocked] = useState(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isValidEmail(email)) {
            setError('Digite um e-mail válido, ex.: cliente@email.com.');
            return;
        }

        if (isOptedOut?.(email)) {
            setIsBlocked(true);
            setIsOpened(false);
            return;
        }

        const proposal = settings.proposals.find(({ id }) => id === proposalId) ?? activeProposal;
        openEmailCompose(
            email.trim(),
            renderProposal(proposal, settings.company, name),
            settings.emailProvider,
        );
        setIsOpened(true);
    };

    return (
        <StepCard
            step={isEmailOnly ? 2 : 3}
            title="Qual é o e-mail do cliente?"
            description={
                isEmailOnly ? (
                    <>
                        A proposta para <strong>{name}</strong> será enviada por e-mail.
                    </>
                ) : (
                    <>
                        <strong>{name}</strong> não tem WhatsApp. A proposta será enviada por e-mail.
                    </>
                )
            }
        >
            <form onSubmit={handleSubmit} noValidate>
                <TextField
                    label="E-mail"
                    type="email"
                    inputMode="email"
                    placeholder="cliente@email.com"
                    icon={<Mail size={18} />}
                    value={email}
                    onChange={({ target }) => {
                        setEmail(target.value);
                        setError(undefined);
                        setIsOpened(false);
                        setIsBlocked(false);
                    }}
                    error={error}
                    autoComplete="off"
                    autoFocus
                />

                {settings.proposals.length > 1 && (
                    <FieldGroup style={{ marginTop: 16 }}>
                        <label htmlFor="proposal-select">Modelo de proposta</label>
                        <NativeSelect
                            id="proposal-select"
                            value={proposalId}
                            onChange={({ target }) => {
                                setProposalId(target.value);
                                setIsOpened(false);
                            }}
                        >
                            {settings.proposals.map(({ id, name: proposalName }) => (
                                <option key={id} value={id}>
                                    {proposalName}
                                </option>
                            ))}
                        </NativeSelect>
                    </FieldGroup>
                )}

                {isBlocked && (
                    <Notice $tone="danger" role="alert">
                        <p>
                            <strong>Este cliente pediu para não ser contatado.</strong> Por respeito à LGPD, a
                            ferramenta não permite um novo envio para este e-mail.
                        </p>
                    </Notice>
                )}

                {isOpened && (
                    <Notice $tone="success" role="status">
                        <p>O e-mail foi aberto já preenchido. Envie por lá e depois confirme abaixo.</p>
                    </Notice>
                )}

                {isSkipping && <FailureReasonPicker value={reason} onChange={setReason} />}

                <ButtonRow>
                    {isSkipping ? (
                        <>
                            <Button $variant="ghost" onClick={() => setIsSkipping(false)}>
                                Cancelar
                            </Button>
                            <Button onClick={() => onSkip(reason)}>Registrar sem envio</Button>
                        </>
                    ) : (
                        <>
                            <Button $variant="ghost" onClick={onBack}>
                                <ArrowLeft size={18} aria-hidden="true" />
                                Voltar
                            </Button>
                            {!isEmailOnly && (
                                <Button $variant="ghost" onClick={() => setIsSkipping(true)}>
                                    Cliente sem e-mail
                                </Button>
                            )}
                            {isOpened ? (
                                <>
                                    <Button type="submit" $variant="secondary">
                                        Abrir de novo
                                    </Button>
                                    <Button
                                        $size="lg"
                                        onClick={() => {
                                            const proposal =
                                                settings.proposals.find(({ id }) => id === proposalId) ??
                                                activeProposal;
                                            onSent(email.trim(), proposal.name);
                                        }}
                                    >
                                        <Check size={20} aria-hidden="true" />
                                        E-mail enviado
                                    </Button>
                                </>
                            ) : (
                                <Button type="submit" $size="lg" disabled={isBlocked}>
                                    <Send size={18} aria-hidden="true" />
                                    Abrir e-mail com a proposta
                                </Button>
                            )}
                        </>
                    )}
                </ButtonRow>
            </form>
        </StepCard>
    );
};

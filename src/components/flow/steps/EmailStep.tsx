import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Copy, Mail, Send } from 'lucide-react';
import { FAILURE_REASONS, type FailureReason } from '../../../config';
import { useSettings } from '../../../context/useSettings';
import {
    buildEmailHtml,
    canCopyFormattedText,
    copyFormattedText,
    isValidEmail,
    openEmailCompose,
    renderProposal,
} from '../../../utils/links';
import { FieldGroup, NativeSelect, Preview } from '../../settings/formStyles';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { FlowPanel } from './FlowPanel';
import { TextField } from '../../ui/TextField';
import { FailureReasonPicker } from './FailureReasonPicker';

type CopyState = 'in-link' | 'copied' | 'failed';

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
    const [copyState, setCopyState] = useState<CopyState>('in-link');

    const getContent = () => {
        const proposal = settings.proposals.find(({ id }) => id === proposalId) ?? activeProposal;
        return renderProposal(proposal, settings.company, name);
    };

    const preview = getContent();

    const copyBody = (body: string) => {
        copyFormattedText(buildEmailHtml(body, settings.company.name), body).then(
            () => setCopyState('copied'),
            () => setCopyState('failed'),
        );
    };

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

        // O texto da proposta vai direto no corpo do e-mail: nada de Ctrl+V.
        openEmailCompose(email.trim(), getContent(), settings.emailProvider);
        setCopyState('in-link');
        setIsOpened(true);
    };

    return (
        <FlowPanel
            title={isEmailOnly ? 'Enviar a proposta por e-mail' : 'Sem WhatsApp: enviar por e-mail'}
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
                    label="E-mail do cliente"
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
                    autoFocus={!initialEmail}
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

                <FieldGroup style={{ marginTop: 16 }}>
                    <strong>Prévia do e-mail</strong>
                    <Preview
                        aria-label="Prévia do e-mail"
                        style={{ background: '#F5F6F8', maxHeight: 260, overflowY: 'auto' }}
                    >
                        <strong>Assunto: {preview.subject}</strong>
                        {'\n\n'}
                        {preview.body}
                    </Preview>
                </FieldGroup>

                {isBlocked && (
                    <Notice $tone="danger" role="alert">
                        <p>
                            <strong>Este cliente pediu para não ser contatado.</strong> Por respeito à LGPD, a
                            ferramenta não permite um novo envio para este e-mail.
                        </p>
                    </Notice>
                )}

                {isOpened && (
                    <Notice $tone={copyState === 'failed' ? 'warning' : 'success'} role="status">
                        {copyState === 'in-link' && (
                            <p>
                                O e-mail foi aberto já preenchido, com destinatário, assunto e o texto da
                                proposta. Envie por lá e depois confirme abaixo.
                            </p>
                        )}
                        {copyState === 'copied' && (
                            <p>
                                Texto copiado. O e-mail aberto já traz a proposta; use a cópia só se precisar.
                            </p>
                        )}
                        {copyState === 'failed' && (
                            <p>
                                Não consegui copiar o texto, mas o e-mail aberto já traz a proposta no corpo.
                            </p>
                        )}
                        {canCopyFormattedText() && (
                            <Button $variant="ghost" onClick={() => copyBody(getContent().body)}>
                                <Copy size={16} aria-hidden="true" />
                                Copiar o texto (opcional)
                            </Button>
                        )}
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
        </FlowPanel>
    );
};

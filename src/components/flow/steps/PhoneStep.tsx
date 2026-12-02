import { useState, type FormEvent } from 'react';
import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react';
import type { ContactRecord } from '../../../types/contact';
import { formatDateTime } from '../../../utils/format';
import { formatPhoneMask, normalizeBrazilianPhone } from '../../../utils/phone';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { StepCard } from '../../ui/StepCard';
import { TextField } from '../../ui/TextField';

interface PhoneStepProps {
    name: string;
    initialPhone?: string;
    findByPhone: (phone: string) => ContactRecord | undefined;
    isOptedOut: (phone: string) => boolean;
    onCheck: (phone: string) => void;
    onUseEmail: () => void;
    onBack: () => void;
}

export const PhoneStep = ({
    name,
    initialPhone,
    findByPhone,
    isOptedOut,
    onCheck,
    onUseEmail,
    onBack,
}: PhoneStepProps) => {
    const [phone, setPhone] = useState(initialPhone ? formatPhoneMask(initialPhone.slice(2)) : '');
    const [error, setError] = useState<string>();
    const [duplicate, setDuplicate] = useState<ContactRecord>();
    const [isBlocked, setIsBlocked] = useState(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const normalized = normalizeBrazilianPhone(phone);

        if (!normalized) {
            setError('Telefone inválido. Use DDD + número, ex.: (11) 98765-4321.');
            return;
        }

        if (isOptedOut(normalized)) {
            setIsBlocked(true);
            return;
        }

        const existing = findByPhone(normalized);
        const isChosenClient = normalized === initialPhone;
        if (
            existing &&
            existing.status !== 'Pendente' &&
            !isChosenClient &&
            duplicate?.phone !== normalized
        ) {
            setDuplicate(existing);
            return;
        }

        onCheck(normalized);
    };

    return (
        <StepCard
            step={2}
            title="Telefone ou e-mail?"
            description={
                <>
                    Cliente: <strong>{name}</strong>. Digite o telefone para conferir o WhatsApp ou, se você
                    só tiver o e-mail, envie a proposta por e-mail.
                </>
            }
        >
            <form onSubmit={handleSubmit} noValidate>
                <TextField
                    label="Telefone com DDD"
                    type="tel"
                    inputMode="numeric"
                    placeholder="(11) 98765-4321"
                    icon={<Phone size={18} />}
                    value={phone}
                    onChange={({ target }) => {
                        setPhone(formatPhoneMask(target.value));
                        setError(undefined);
                        setDuplicate(undefined);
                        setIsBlocked(false);
                    }}
                    error={error}
                    autoComplete="off"
                    autoFocus
                />

                {isBlocked && (
                    <Notice $tone="danger" role="alert">
                        <p>
                            <strong>Este cliente pediu para não ser contatado.</strong> Por respeito à LGPD, a
                            ferramenta não permite um novo envio para este número.
                        </p>
                    </Notice>
                )}

                {duplicate && (
                    <Notice $tone="warning" role="alert">
                        <p>
                            <strong>Este número já foi verificado</strong> em{' '}
                            {formatDateTime(duplicate.updatedAt)} ({duplicate.name} · {duplicate.status}). O
                            novo contato entra no histórico dele.
                        </p>
                        <p>Clique de novo no botão se quiser verificar mesmo assim.</p>
                    </Notice>
                )}

                <ButtonRow>
                    <Button $variant="ghost" onClick={onBack}>
                        <ArrowLeft size={18} aria-hidden="true" />
                        Voltar
                    </Button>
                    <Button $variant="secondary" onClick={onUseEmail}>
                        <Mail size={18} aria-hidden="true" />
                        Usar e-mail
                    </Button>
                    <Button type="submit" $variant="whatsapp" $size="lg" disabled={isBlocked}>
                        <MessageCircle size={20} aria-hidden="true" />
                        {duplicate ? 'Verificar mesmo assim' : 'Verificar no WhatsApp'}
                    </Button>
                </ButtonRow>
            </form>
        </StepCard>
    );
};

import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Contact, Mail, MessageCircle, Phone, type LucideIcon } from 'lucide-react';
import type { ContactChoice } from '../../../hooks/useContactFlow';
import type { ContactMode, ContactRecord } from '../../../types/contact';
import { formatDateTime } from '../../../utils/format';
import { isValidEmail } from '../../../utils/links';
import { formatPhoneMask, normalizeBrazilianPhone } from '../../../utils/phone';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { TextField } from '../../ui/TextField';
import { Fields, Option, Options } from './ContactStep.styles';
import { FlowPanel } from './FlowPanel';

interface ContactStepProps {
    name: string;
    initial: ContactChoice;
    findByPhone: (phone: string) => ContactRecord | undefined;
    isOptedOut: (phone: string) => boolean;
    isEmailOptedOut?: (email: string) => boolean;
    onContinue: (choice: ContactChoice) => void;
    onBack: () => void;
}

interface ContactOption {
    mode: ContactMode;
    label: string;
    description: string;
    icon: LucideIcon;
}

const CONTACT_OPTIONS: ContactOption[] = [
    {
        mode: 'phone',
        label: 'Só telefone',
        description: 'Confere o WhatsApp e envia a mensagem por lá.',
        icon: Phone,
    },
    { mode: 'email', label: 'Só e-mail', description: 'Envia a proposta por e-mail.', icon: Mail },
    {
        mode: 'both',
        label: 'Telefone e e-mail',
        description: 'Tenta o WhatsApp; se não tiver, vai por e-mail.',
        icon: Contact,
    },
];

interface ContactErrors {
    phone?: string;
    email?: string;
}

const usesPhone = (mode: ContactMode) => mode !== 'email';
const usesEmail = (mode: ContactMode) => mode !== 'phone';

const getPhoneError = (phone: string): string | undefined => {
    if (!phone.trim()) return 'Digite o telefone com DDD.';
    return normalizeBrazilianPhone(phone)
        ? undefined
        : 'Telefone inválido. Use DDD + número, ex.: (11) 98765-4321.';
};

const getEmailError = (email: string): string | undefined => {
    if (!email.trim()) return 'Digite o e-mail do cliente.';
    return isValidEmail(email) ? undefined : 'Digite um e-mail válido, ex.: cliente@email.com.';
};

const validateContact = (mode: ContactMode, phone: string, email: string): ContactErrors => ({
    phone: usesPhone(mode) ? getPhoneError(phone) : undefined,
    email: usesEmail(mode) ? getEmailError(email) : undefined,
});

const toMask = (phone: string) => (phone ? formatPhoneMask(phone.slice(2)) : '');

export const ContactStep = ({
    name,
    initial,
    findByPhone,
    isOptedOut,
    isEmailOptedOut,
    onContinue,
    onBack,
}: ContactStepProps) => {
    const [mode, setMode] = useState(initial.mode);
    const [phone, setPhone] = useState(toMask(initial.phone));
    const [email, setEmail] = useState(initial.email);
    const [errors, setErrors] = useState<ContactErrors>({});
    const [duplicate, setDuplicate] = useState<ContactRecord>();
    const [isBlocked, setIsBlocked] = useState(false);

    const resetWarnings = () => {
        setDuplicate(undefined);
        setIsBlocked(false);
    };

    const warnIfAlreadyChecked = (normalizedPhone: string): boolean => {
        const existing = findByPhone(normalizedPhone);
        const isChosenClient = normalizedPhone === initial.phone;
        const needsWarning = existing && existing.status !== 'Pendente' && !isChosenClient;

        if (!needsWarning || duplicate?.phone === normalizedPhone) return false;
        setDuplicate(existing);
        return true;
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nextErrors = validateContact(mode, phone, email);
        setErrors(nextErrors);
        if (nextErrors.phone || nextErrors.email) return;

        const normalizedPhone = usesPhone(mode) ? (normalizeBrazilianPhone(phone) ?? '') : '';
        const trimmedEmail = usesEmail(mode) ? email.trim() : '';

        const isOptedOutContact =
            (normalizedPhone && isOptedOut(normalizedPhone)) ||
            (trimmedEmail && isEmailOptedOut?.(trimmedEmail));
        if (isOptedOutContact) {
            setIsBlocked(true);
            return;
        }

        if (normalizedPhone && warnIfAlreadyChecked(normalizedPhone)) return;

        onContinue({ mode, phone: normalizedPhone, email: trimmedEmail });
    };

    const isEmailOnly = mode === 'email';

    return (
        <FlowPanel
            title="Como você quer cadastrar o contato?"
            description={
                <>
                    Cliente: <strong>{name}</strong>
                </>
            }
        >
            <form onSubmit={handleSubmit} noValidate>
                <Options role="radiogroup" aria-label="Forma de contato">
                    {CONTACT_OPTIONS.map(({ mode: optionMode, label, description, icon: Icon }) => (
                        <Option key={optionMode} $checked={mode === optionMode}>
                            <input
                                type="radio"
                                name="contact-mode"
                                value={optionMode}
                                checked={mode === optionMode}
                                onChange={() => {
                                    setMode(optionMode);
                                    setErrors({});
                                    resetWarnings();
                                }}
                            />
                            <strong>
                                <Icon size={18} aria-hidden="true" />
                                {label}
                            </strong>
                            <small>{description}</small>
                        </Option>
                    ))}
                </Options>

                <Fields>
                    {usesPhone(mode) && (
                        <TextField
                            label="Telefone com DDD"
                            type="tel"
                            inputMode="numeric"
                            placeholder="(11) 98765-4321"
                            icon={<Phone size={18} />}
                            value={phone}
                            onChange={({ target }) => {
                                setPhone(formatPhoneMask(target.value));
                                setErrors((current) => ({ ...current, phone: undefined }));
                                resetWarnings();
                            }}
                            error={errors.phone}
                            autoComplete="off"
                            autoFocus
                        />
                    )}
                    {usesEmail(mode) && (
                        <TextField
                            label="E-mail"
                            type="email"
                            inputMode="email"
                            placeholder="cliente@email.com"
                            icon={<Mail size={18} />}
                            value={email}
                            onChange={({ target }) => {
                                setEmail(target.value);
                                setErrors((current) => ({ ...current, email: undefined }));
                                resetWarnings();
                            }}
                            error={errors.email}
                            autoComplete="off"
                            autoFocus={isEmailOnly}
                        />
                    )}
                </Fields>

                {isBlocked && (
                    <Notice $tone="danger" role="alert">
                        <p>
                            <strong>Este cliente pediu para não ser contatado.</strong> Por respeito à LGPD, a
                            ferramenta não permite um novo envio para este número ou e-mail.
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
                    {isEmailOnly ? (
                        <Button type="submit" $size="lg" disabled={isBlocked}>
                            Continuar para o e-mail
                            <ArrowRight size={20} aria-hidden="true" />
                        </Button>
                    ) : (
                        <Button type="submit" $variant="whatsapp" $size="lg" disabled={isBlocked}>
                            <MessageCircle size={20} aria-hidden="true" />
                            {duplicate ? 'Verificar mesmo assim' : 'Verificar no WhatsApp'}
                        </Button>
                    )}
                </ButtonRow>
            </form>
        </FlowPanel>
    );
};

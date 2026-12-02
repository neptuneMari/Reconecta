import { useState, type FormEvent } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import type { ClientEdit } from '../../hooks/useContactRecords';
import type { ContactChannel, ContactRecord } from '../../types/contact';
import { isValidEmail } from '../../utils/links';
import { formatPersonName } from '../../utils/messages';
import { formatPhoneMask, normalizeBrazilianPhone, normalizeStoredPhone } from '../../utils/phone';
import { FieldGroup, NativeSelect } from '../settings/formStyles';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { Form, Row, Section } from './ClientDetail.styles';

interface ClientEditFormProps {
    client: ContactRecord;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onSave: (changes: ClientEdit) => void;
    onCancel: () => void;
}

interface EditFields {
    name: string;
    phone: string;
    email: string;
    responsible: string;
    tags: string;
    preferredChannel: ContactChannel;
}

type EditErrors = Partial<Record<keyof EditFields, string>>;

const toFields = (client: ContactRecord): EditFields => ({
    name: client.name,
    phone: client.phone ? formatPhoneMask(client.phone.slice(2)) : '',
    email: client.email ?? '',
    responsible: client.responsible ?? '',
    tags: (client.tags ?? []).join(', '),
    preferredChannel: client.preferredChannel ?? 'Nenhum',
});

/** `undefined` = sem telefone; `null` = telefone inválido. */
const parsePhone = (typed: string, currentPhone?: string): string | null | undefined => {
    if (!typed.trim()) return undefined;
    const isUnchangedOldNumber = normalizeStoredPhone(typed) === currentPhone;
    return normalizeBrazilianPhone(typed) ?? (isUnchangedOldNumber ? currentPhone : null);
};

const toTags = (text: string): string[] =>
    text
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);

export const ClientEditForm = ({
    client,
    isPhoneTaken,
    isEmailTaken,
    onSave,
    onCancel,
}: ClientEditFormProps) => {
    const [fields, setFields] = useState(() => toFields(client));
    const [errors, setErrors] = useState<EditErrors>({});

    const update = (changes: Partial<EditFields>) => setFields((current) => ({ ...current, ...changes }));

    const getPhoneError = (phone: string | null | undefined, email: string): string | undefined => {
        if (phone === null) return 'Telefone inválido.';
        if (phone && isPhoneTaken(phone, client.id)) return 'Outro cliente já usa este telefone.';
        if (!phone && !email) return 'Informe o telefone ou o e-mail.';
        return undefined;
    };

    const getEmailError = (phone: string | null | undefined, email: string): string | undefined => {
        if (!email) return undefined;
        if (!isValidEmail(email)) return 'E-mail inválido.';
        if (!phone && isEmailTaken(email, client.id)) return 'Outro cliente já usa este e-mail.';
        return undefined;
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const phone = parsePhone(fields.phone, client.phone);
        const email = fields.email.trim();
        const nextErrors: EditErrors = {
            name: fields.name.trim().length < 2 ? 'Digite o nome do cliente.' : undefined,
            phone: getPhoneError(phone, email),
            email: getEmailError(phone, email),
        };

        setErrors(nextErrors);
        if (Object.values(nextErrors).some(Boolean) || phone === null) return;

        onSave({
            name: formatPersonName(fields.name),
            phone,
            email: email || undefined,
            responsible: fields.responsible.trim() || undefined,
            tags: toTags(fields.tags),
            preferredChannel: fields.preferredChannel === 'Nenhum' ? undefined : fields.preferredChannel,
        });
    };

    return (
        <Section>
            <h3>Editar dados</h3>
            <Form onSubmit={handleSubmit} noValidate>
                <TextField
                    label="Nome"
                    value={fields.name}
                    error={errors.name}
                    onChange={({ target }) => update({ name: target.value })}
                />
                <TextField
                    label="Telefone"
                    type="tel"
                    value={fields.phone}
                    error={errors.phone}
                    onChange={({ target }) => update({ phone: formatPhoneMask(target.value) })}
                />
                <TextField
                    label="E-mail"
                    type="email"
                    value={fields.email}
                    error={errors.email}
                    onChange={({ target }) => update({ email: target.value })}
                />
                <TextField
                    label="Responsável pelo contato"
                    placeholder="Ex.: Mariana"
                    value={fields.responsible}
                    onChange={({ target }) => update({ responsible: target.value })}
                />
                <TextField
                    label="Tags (separadas por vírgula)"
                    placeholder="Ex.: indicação, São Paulo"
                    value={fields.tags}
                    onChange={({ target }) => update({ tags: target.value })}
                />
                <FieldGroup>
                    <label htmlFor="preferred-channel">Canal preferido</label>
                    <NativeSelect
                        id="preferred-channel"
                        value={fields.preferredChannel}
                        onChange={({ target }) =>
                            update({ preferredChannel: target.value as ContactChannel })
                        }
                    >
                        <option value="Nenhum">Sem preferência</option>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="E-mail">E-mail</option>
                    </NativeSelect>
                </FieldGroup>
                <Row>
                    <Button $variant="ghost" onClick={onCancel}>
                        <ArrowLeft size={16} aria-hidden="true" />
                        Cancelar
                    </Button>
                    <Button type="submit">
                        <Save size={16} aria-hidden="true" />
                        Salvar
                    </Button>
                </Row>
            </Form>
        </Section>
    );
};

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, Save } from 'lucide-react';
import type { EdicaoCliente } from '../../hooks/useClientes';
import type { CanalContato, Cliente } from '../../types/cliente';
import { isValidEmail } from '../../utils/links';
import { formatPersonName } from '../../utils/mensagens';
import { formatPhoneMask, normalizeBrazilianPhone, normalizeStoredPhone } from '../../utils/telefone';
import { FieldGroup, NativeSelect } from '../configuracoes/formStyles';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { SugestaoEmail } from '../ui/SugestaoEmail';
import { Form, Row } from './DetalheCliente.styles';
import styled from 'styled-components';
const EditGrid = styled(Form)`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    input,
    select {
        min-height: 40px;
        padding-top: 8px;
        padding-bottom: 8px;
    }
    @media (max-width: 600px) {
        grid-template-columns: 1fr;
    }
`;
const Footer = styled(Row)`
    grid-column: 1/-1;
    position: sticky;
    bottom: 0;
    padding: 12px 0;
    background: ${({ theme }) => theme.colors.surface};
    border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

interface FormEdicaoClienteProps {
    cliente: Cliente;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onSave: (changes: EdicaoCliente) => void | Promise<void>;
    onCancel: () => void;
}

interface EditFields {
    name: string;
    phone: string;
    email: string;
    responsible: string;
    tags: string;
    preferredChannel: CanalContato;
}

type EditErrors = Partial<Record<keyof EditFields, string>>;

const toFields = (cliente: Cliente): EditFields => ({
    name: cliente.name,
    phone: cliente.phone ? formatPhoneMask(cliente.phone.slice(2)) : '',
    email: cliente.email ?? '',
    responsible: cliente.responsible ?? '',
    tags: (cliente.tags ?? []).join(', '),
    preferredChannel: cliente.preferredChannel ?? 'Nenhum',
});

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

export const FormEdicaoCliente = ({
    cliente,
    isPhoneTaken,
    isEmailTaken,
    onSave,
    onCancel,
}: FormEdicaoClienteProps) => {
    const {
        watch,
        setValue,
        setError,
        clearErrors,
        handleSubmit,
        formState: { errors: fieldErrors },
    } = useForm<EditFields>({ defaultValues: toFields(cliente) });
    const fields = watch();

    const errors = Object.fromEntries(
        Object.entries(fieldErrors).map(([key, value]) => [key, value.message]),
    ) as EditErrors;
    const update = (changes: Partial<EditFields>) => {
        for (const key of Object.keys(changes) as (keyof EditFields)[]) {
            const value = changes[key];
            if (value !== undefined) setValue(key, value, { shouldDirty: true });
            clearErrors(key);
        }
    };

    const getPhoneError = (phone: string | null | undefined, email: string): string | undefined => {
        if (phone === null) return 'Telefone inválido.';
        if (phone && isPhoneTaken(phone, cliente.id)) return 'Outro cliente já usa este telefone.';
        if (!phone && !email) return 'Informe o telefone ou o e-mail.';
        return undefined;
    };

    const getEmailError = (phone: string | null | undefined, email: string): string | undefined => {
        if (!email) return undefined;
        if (!isValidEmail(email)) return 'E-mail inválido.';
        if (!phone && isEmailTaken(email, cliente.id)) return 'Outro cliente já usa este e-mail.';
        return undefined;
    };

    const submit = handleSubmit(async (fields) => {
        clearErrors();
        const phone = parsePhone(fields.phone, cliente.phone);
        const email = fields.email.trim();
        const nextErrors: EditErrors = {
            name: !z.string().trim().min(2).safeParse(fields.name).success
                ? 'Digite o nome do cliente.'
                : undefined,
            phone: getPhoneError(phone, email),
            email: getEmailError(phone, email),
        };

        for (const key of Object.keys(nextErrors) as (keyof EditFields)[]) {
            if (nextErrors[key]) setError(key, { message: nextErrors[key] });
        }
        if (Object.values(nextErrors).some(Boolean) || phone === null) return;

        await onSave({
            name: formatPersonName(fields.name),
            phone,
            email: email || undefined,
            responsible: fields.responsible.trim() || undefined,
            tags: toTags(fields.tags),
            preferredChannel: fields.preferredChannel === 'Nenhum' ? undefined : fields.preferredChannel,
        });
    });

    return (
        <EditGrid onSubmit={submit} noValidate>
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

            <div>
                <SugestaoEmail email={fields.email} onApply={(email) => update({ email })} />
            </div>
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
                    onChange={({ target }) => update({ preferredChannel: target.value as CanalContato })}
                >
                    <option value="Nenhum">Sem preferência</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="E-mail">E-mail</option>
                </NativeSelect>
            </FieldGroup>
            <Footer>
                <Button type="button" $variant="ghost" onClick={onCancel}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    Cancelar
                </Button>
                <Button type="submit">
                    <Save size={16} aria-hidden="true" />
                    Salvar
                </Button>
            </Footer>
        </EditGrid>
    );
};

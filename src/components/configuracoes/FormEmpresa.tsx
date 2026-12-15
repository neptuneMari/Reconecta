import { useState, type FormEvent } from 'react';
import { Building2, Globe, Landmark, Phone, Save, User } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { EmailProvider, WhatsAppTarget } from '../../types/configuracoes';
import { formatPhoneMask, normalizeBrazilianPhone } from '../../utils/telefone';
import { getSignature } from '../../utils/template';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { FieldGroup, Form, FormActions, NativeSelect, Preview, Saved } from './formStyles';
import { useSavedFlag } from '../../hooks/useSavedFlag';
import { isEmpresaPadrao } from '../../utils/configuracoes';

const PROVIDERS: { value: EmailProvider; label: string }[] = [
    { value: 'gmail', label: 'Gmail (nova aba do navegador)' },
    { value: 'outlook', label: 'Outlook na web (Microsoft 365)' },
    { value: 'app', label: 'Programa de e-mail do computador' },
];

const WHATSAPP_TARGETS: { value: WhatsAppTarget; label: string }[] = [
    { value: 'app', label: 'App do WhatsApp no computador (troca de conversa sem abrir abas)' },
    { value: 'web', label: 'WhatsApp Web no navegador (pode abrir uma aba por cliente)' },
];

type Errors = Partial<Record<'name' | 'senderName' | 'contactPhone', string>>;

export const FormEmpresa = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const [draft, setDraft] = useState({
        ...configuracoes.company,
        name: isEmpresaPadrao(configuracoes.company) ? '' : configuracoes.company.name,
        contactPhone: configuracoes.company.contactPhone
            ? formatPhoneMask(configuracoes.company.contactPhone.slice(2))
            : '',
        emailProvider: configuracoes.emailProvider,
        whatsappTarget: configuracoes.whatsappTarget,
    });
    const [errors, setErrors] = useState<Errors>({});
    const { isSaved, markSaved } = useSavedFlag();

    const normalizedPhone = draft.contactPhone.trim() ? normalizeBrazilianPhone(draft.contactPhone) : '';
    const signaturePreview = getSignature({
        ...draft,
        name: draft.name.trim() || 'Empresa',
        contactPhone: normalizedPhone ?? '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextErrors: Errors = {};

        if (!draft.name.trim()) nextErrors.name = 'Digite o nome da empresa.';
        if (!draft.senderName.trim()) nextErrors.senderName = 'Digite o nome de quem envia as mensagens.';
        if (normalizedPhone === null) {
            nextErrors.contactPhone = 'Telefone inválido. Use DDD + número, ex.: (11) 98765-4321.';
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;

        updateConfiguracoes({
            company: {
                name: draft.name.trim(),
                legalName: draft.legalName.trim(),
                senderName: draft.senderName.trim(),
                website: draft.website.trim(),
                contactPhone: normalizedPhone ?? '',
            },
            emailProvider: draft.emailProvider,
            whatsappTarget: draft.whatsappTarget,
        });
        markSaved();
    };

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <TextField
                label="Nome da empresa"
                icon={<Building2 size={18} />}
                placeholder="Ex.: Loja da Ana"
                value={draft.name}
                error={errors.name}
                onChange={({ target }) => {
                    setDraft({ ...draft, name: target.value });
                    setErrors({ ...errors, name: undefined });
                }}
            />
            <TextField
                label="Razão social (opcional)"
                icon={<Landmark size={18} />}
                placeholder="Ex.: Loja da Ana Ltda."
                value={draft.legalName}
                hint="Aparece na assinatura do e-mail, no lugar de {razaoSocial}. Se ficar vazia, usa o nome da empresa."
                onChange={({ target }) => setDraft({ ...draft, legalName: target.value })}
            />
            <TextField
                label="Nome de quem envia"
                icon={<User size={18} />}
                placeholder="Ex.: Ana"
                value={draft.senderName}
                error={errors.senderName}
                hint="Entra no lugar de {remetente}, nas mensagens do WhatsApp, no e-mail e na assinatura."
                onChange={({ target }) => {
                    setDraft({ ...draft, senderName: target.value });
                    setErrors({ ...errors, senderName: undefined });
                }}
            />
            <TextField
                label="Telefone / WhatsApp para contato (opcional)"
                icon={<Phone size={18} />}
                type="tel"
                inputMode="numeric"
                placeholder="(11) 98765-4321"
                value={draft.contactPhone}
                error={errors.contactPhone}
                hint="O cliente recebe o número e um link para chamar direto no WhatsApp."
                onChange={({ target }) => {
                    setDraft({ ...draft, contactPhone: formatPhoneMask(target.value) });
                    setErrors({ ...errors, contactPhone: undefined });
                }}
            />
            <TextField
                label="Site"
                icon={<Globe size={18} />}
                value={draft.website}
                onChange={({ target }) => setDraft({ ...draft, website: target.value })}
            />
            <FieldGroup>
                <strong>Prévia da assinatura</strong>
                <Preview style={{ background: 'light-dark(#F5F6F8, #1E2128)' }}>
                    {signaturePreview}
                    {draft.website.trim() && `\n${draft.website.trim()}`}
                </Preview>
            </FieldGroup>
            <FieldGroup>
                <label htmlFor="email-provider">Onde abrir os e-mails</label>
                <NativeSelect
                    id="email-provider"
                    value={draft.emailProvider}
                    onChange={({ target }) =>
                        setDraft({ ...draft, emailProvider: target.value as EmailProvider })
                    }
                >
                    {PROVIDERS.map(({ value, label }) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </NativeSelect>
            </FieldGroup>
            <FieldGroup>
                <label htmlFor="whatsapp-target">Onde abrir o WhatsApp</label>
                <NativeSelect
                    id="whatsapp-target"
                    value={draft.whatsappTarget}
                    onChange={({ target }) =>
                        setDraft({ ...draft, whatsappTarget: target.value as WhatsAppTarget })
                    }
                >
                    {WHATSAPP_TARGETS.map(({ value, label }) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </NativeSelect>
            </FieldGroup>
            <FormActions>
                {isSaved && <Saved role="status">Salvo!</Saved>}
                <Button type="submit">
                    <Save size={18} aria-hidden="true" />
                    Salvar dados da empresa
                </Button>
            </FormActions>
        </Form>
    );
};

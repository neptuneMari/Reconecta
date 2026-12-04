import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Building2, ChevronDown, Globe, Landmark, Phone, User } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { isEmpresaPadrao } from '../../utils/configuracoes';
import { applyModeloRamo, MODELOS_RAMO } from '../../utils/modelosRamo';
import { formatPhoneMask, normalizeBrazilianPhone } from '../../utils/telefone';
import { FieldGroup, NativeSelect } from '../configuracoes/formStyles';
import { Button, ButtonRow } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { Backdrop, CamposDetalhes, Detalhes, Panel } from './DialogoBoasVindas.styles';

type Erros = Partial<Record<'senderName' | 'name' | 'contactPhone', string>>;

export const DialogoBoasVindas = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const { company } = configuracoes;
    const [draft, setDraft] = useState(() => ({
        senderName: '',
        name: isEmpresaPadrao(company) ? '' : company.name,
        legalName: company.legalName,
        contactPhone: company.contactPhone ? formatPhoneMask(company.contactPhone.slice(2)) : '',
        website: company.website,
    }));
    const [presetId, setPresetId] = useState(MODELOS_RAMO[0].id);
    const [erros, setErros] = useState<Erros>({});

    const isOpen = !company.senderName.trim();

    useEffect(() => {
        const root = document.getElementById('root');
        if (!isOpen || !root) return;
        root.setAttribute('inert', '');
        return () => root.removeAttribute('inert');
    }, [isOpen]);

    if (!isOpen) return null;

    const update = (campo: keyof typeof draft, valor: string) => {
        setDraft({ ...draft, [campo]: valor });
        setErros({ ...erros, [campo]: undefined });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const telefone = draft.contactPhone.trim() ? normalizeBrazilianPhone(draft.contactPhone) : '';
        const proximosErros: Erros = {};

        if (!draft.senderName.trim()) proximosErros.senderName = 'Digite o seu nome.';
        if (!draft.name.trim()) proximosErros.name = 'Digite o nome da empresa.';
        if (telefone === null) {
            proximosErros.contactPhone = 'Telefone inválido. Use DDD + número, ex.: (11) 98765-4321.';
        }

        setErros(proximosErros);
        if (Object.keys(proximosErros).length) return;

        updateConfiguracoes({
            ...(presetId !== MODELOS_RAMO[0].id && applyModeloRamo(configuracoes, presetId)),
            company: {
                senderName: draft.senderName.trim(),
                name: draft.name.trim(),
                legalName: draft.legalName.trim(),
                contactPhone: telefone ?? '',
                website: draft.website.trim(),
            },
        });
    };

    return createPortal(
        <Backdrop>
            <Panel
                role="dialog"
                aria-modal="true"
                aria-labelledby="welcome-title"
                onSubmit={handleSubmit}
                noValidate
            >
                <h2 id="welcome-title">Antes de começar</h2>
                <p>
                    Esses dados entram nas mensagens e na assinatura do e-mail. Dá para trocar depois em
                    Configurações, na aba Empresa.
                </p>
                <TextField
                    label="Seu nome"
                    icon={<User size={18} />}
                    placeholder="Ex.: Ana"
                    value={draft.senderName}
                    error={erros.senderName}
                    onChange={({ target }) => update('senderName', target.value)}
                    autoFocus
                />
                <TextField
                    label="Nome da empresa"
                    icon={<Building2 size={18} />}
                    placeholder="Ex.: Loja da Ana"
                    hint="É assim que o cliente vai ver a empresa na mensagem."
                    value={draft.name}
                    error={erros.name}
                    onChange={({ target }) => update('name', target.value)}
                />
                <FieldGroup>
                    <label htmlFor="business-type">Tipo de negócio</label>
                    <NativeSelect
                        id="business-type"
                        value={presetId}
                        onChange={({ target }) => setPresetId(target.value)}
                    >
                        {MODELOS_RAMO.map(({ id, label }) => (
                            <option key={id} value={id}>
                                {label}
                            </option>
                        ))}
                    </NativeSelect>
                    <small>Já deixa as mensagens prontas para esse ramo.</small>
                </FieldGroup>

                <Detalhes open={Boolean(erros.contactPhone) || undefined}>
                    <summary>
                        Mais detalhes para o e-mail <small>(opcional)</small>
                        <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <CamposDetalhes>
                        <TextField
                            label="Razão social"
                            icon={<Landmark size={18} />}
                            placeholder="Ex.: Loja da Ana Ltda."
                            hint="Vai na assinatura do e-mail. Se ficar vazia, usa o nome da empresa."
                            value={draft.legalName}
                            onChange={({ target }) => update('legalName', target.value)}
                        />
                        <TextField
                            label="Telefone / WhatsApp para contato"
                            icon={<Phone size={18} />}
                            type="tel"
                            inputMode="numeric"
                            placeholder="(11) 98765-4321"
                            value={draft.contactPhone}
                            error={erros.contactPhone}
                            onChange={({ target }) => update('contactPhone', formatPhoneMask(target.value))}
                        />
                        <TextField
                            label="Site"
                            icon={<Globe size={18} />}
                            placeholder="Ex.: www.lojadaana.com.br"
                            value={draft.website}
                            onChange={({ target }) => update('website', target.value)}
                        />
                    </CamposDetalhes>
                </Detalhes>

                <ButtonRow>
                    <Button type="submit">Salvar e começar</Button>
                </ButtonRow>
            </Panel>
        </Backdrop>,
        document.body,
    );
};

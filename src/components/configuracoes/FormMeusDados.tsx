import { useRef, useState, type FormEvent } from 'react';
import { Briefcase, Camera, Mail, Phone, Save, Trash2, User } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useSavedFlag } from '../../hooks/useSavedFlag';
import { reduzirFoto, TIPOS_FOTO } from '../../utils/foto';
import { getInitials } from '../../utils/format';
import { formatPhoneMask, normalizeBrazilianPhone } from '../../utils/telefone';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { TextField } from '../ui/TextField';
import { Form, FormActions, Saved } from './formStyles';
import { Duas, Foto, FotoLinha } from './FormMeusDados.styles';

type Erros = Partial<Record<'nome' | 'email' | 'telefone', string>>;

export const FormMeusDados = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const { perfil, company } = configuracoes;
    const [draft, setDraft] = useState({
        nome: company.senderName,
        cargo: perfil.cargo,
        email: perfil.email,
        telefone: perfil.telefone ? formatPhoneMask(perfil.telefone.slice(2)) : '',
    });
    const [erros, setErros] = useState<Erros>({});
    const [erroFoto, setErroFoto] = useState('');
    const arquivoRef = useRef<HTMLInputElement>(null);
    const { isSaved, markSaved } = useSavedFlag();

    const trocarFoto = async (arquivo?: File) => {
        setErroFoto('');
        if (!arquivo) return;
        try {
            updateConfiguracoes({ perfil: { ...perfil, foto: await reduzirFoto(arquivo) } });
        } catch {
            setErroFoto('Não foi possível usar essa imagem. Escolha uma foto JPG, PNG ou WebP.');
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const telefone = draft.telefone.trim() ? normalizeBrazilianPhone(draft.telefone) : '';
        const proximos: Erros = {};
        if (!draft.nome.trim()) proximos.nome = 'Digite o seu nome.';
        if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
            proximos.email = 'E-mail inválido.';
        if (telefone === null) proximos.telefone = 'Telefone inválido. Use DDD + número.';
        setErros(proximos);
        if (Object.keys(proximos).length) return;

        updateConfiguracoes({
            company: { ...company, senderName: draft.nome.trim() },
            perfil: {
                ...perfil,
                cargo: draft.cargo.trim(),
                email: draft.email.trim(),
                telefone: telefone ?? '',
            },
        });
        markSaved();
    };

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <FotoLinha>
                <Foto aria-hidden={!perfil.foto}>
                    {perfil.foto ? (
                        <img src={perfil.foto} alt="Sua foto de perfil" />
                    ) : (
                        getInitials(draft.nome)
                    )}
                </Foto>
                <div>
                    <Button $variant="secondary" onClick={() => arquivoRef.current?.click()}>
                        <Camera size={16} aria-hidden="true" />
                        {perfil.foto ? 'Trocar foto' : 'Escolher foto'}
                    </Button>
                    {perfil.foto && (
                        <Button
                            $variant="ghost"
                            onClick={() => updateConfiguracoes({ perfil: { ...perfil, foto: undefined } })}
                        >
                            <Trash2 size={16} aria-hidden="true" />
                            Remover
                        </Button>
                    )}
                </div>
                <small>A foto aparece no topo da página. Ela é reduzida e fica só neste navegador.</small>
                <input
                    ref={arquivoRef}
                    type="file"
                    accept={TIPOS_FOTO.join(',')}
                    hidden
                    onChange={({ target }) => {
                        void trocarFoto(target.files?.[0]);
                        target.value = '';
                    }}
                />
            </FotoLinha>
            {erroFoto && (
                <Notice $tone="danger" role="alert">
                    <p>{erroFoto}</p>
                </Notice>
            )}

            <Duas>
                <TextField
                    label="Seu nome"
                    icon={<User size={18} />}
                    hint="É o mesmo nome que assina as mensagens."
                    value={draft.nome}
                    error={erros.nome}
                    onChange={({ target }) => setDraft({ ...draft, nome: target.value })}
                />
                <TextField
                    label="Cargo (opcional)"
                    icon={<Briefcase size={18} />}
                    placeholder="Ex.: Atendimento"
                    value={draft.cargo}
                    onChange={({ target }) => setDraft({ ...draft, cargo: target.value })}
                />
                <TextField
                    label="Seu e-mail (opcional)"
                    type="email"
                    icon={<Mail size={18} />}
                    value={draft.email}
                    error={erros.email}
                    onChange={({ target }) => setDraft({ ...draft, email: target.value })}
                />
                <TextField
                    label="Seu telefone (opcional)"
                    icon={<Phone size={18} />}
                    placeholder="(11) 98765-4321"
                    value={draft.telefone}
                    error={erros.telefone}
                    onChange={({ target }) => setDraft({ ...draft, telefone: formatPhoneMask(target.value) })}
                />
            </Duas>

            <FormActions>
                {isSaved && <Saved role="status">Salvo!</Saved>}
                <Button type="submit">
                    <Save size={18} aria-hidden="true" />
                    Salvar meus dados
                </Button>
            </FormActions>
        </Form>
    );
};

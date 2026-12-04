import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { User } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { applyModeloRamo, MODELOS_RAMO } from '../../utils/modelosRamo';
import { FieldGroup, NativeSelect } from '../configuracoes/formStyles';
import { Button, ButtonRow } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { Backdrop, Panel } from './DialogoNomeRemetente.styles';

export const DialogoNomeRemetente = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const [name, setName] = useState('');
    const [presetId, setPresetId] = useState(MODELOS_RAMO[0].id);
    const [error, setError] = useState<string>();

    const isOpen = !configuracoes.company.senderName.trim();

    useEffect(() => {
        const root = document.getElementById('root');
        if (!isOpen || !root) return;
        root.setAttribute('inert', '');
        return () => root.removeAttribute('inert');
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!name.trim()) {
            setError('Digite o seu nome.');
            return;
        }
        updateConfiguracoes({
            ...(presetId !== MODELOS_RAMO[0].id && applyModeloRamo(configuracoes, presetId)),
            company: { ...configuracoes.company, senderName: name.trim() },
        });
    };

    return createPortal(
        <Backdrop>
            <Panel
                role="dialog"
                aria-modal="true"
                aria-labelledby="sender-name-title"
                onSubmit={handleSubmit}
                noValidate
            >
                <h2 id="sender-name-title">Qual é o seu nome?</h2>
                <p>Vai nas mensagens e na assinatura do e-mail. Dá para trocar depois em Configurações.</p>
                <TextField
                    label="Seu nome"
                    icon={<User size={18} />}
                    placeholder="Ex.: Ana"
                    value={name}
                    error={error}
                    onChange={({ target }) => {
                        setName(target.value);
                        setError(undefined);
                    }}
                    autoFocus
                />
                <FieldGroup style={{ marginTop: 16 }}>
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
                <ButtonRow>
                    <Button type="submit">Salvar e começar</Button>
                </ButtonRow>
            </Panel>
        </Backdrop>,
        document.body,
    );
};

import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { User } from 'lucide-react';
import styled from 'styled-components';
import { useSettings } from '../../context/useSettings';
import { Button, ButtonRow } from '../ui/Button';
import { TextField } from '../ui/TextField';

const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(16, 17, 20, 0.45);
`;

const Panel = styled.form`
    width: 100%;
    max-width: 440px;
    padding: 28px;
    background: ${({ theme }) => theme.colors.surface};
    border-radius: ${({ theme }) => theme.radius.md};
    box-shadow: ${({ theme }) => theme.shadowHover};

    h2 {
        margin: 0 0 8px;
        font-size: ${({ theme }) => theme.fontSize.lg};
    }

    p {
        margin: 0 0 20px;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

/** No primeiro acesso, pergunta o nome de quem vai enviar as mensagens. */
export const SenderNameDialog = () => {
    const { settings, updateSettings } = useSettings();
    const [name, setName] = useState('');
    const [error, setError] = useState<string>();

    const isOpen = !settings.company.senderName.trim();

    // Enquanto a janela está aberta, o resto do site fica "inerte": o Tab e o leitor de tela
    // não saem da janela.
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
        updateSettings({ company: { ...settings.company, senderName: name.trim() } });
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
                <h2 id="sender-name-title">Boas-vindas! Qual é o seu nome?</h2>
                <p>
                    Ele aparece nas mensagens e na assinatura dos e-mails, por exemplo: "Aqui é a Ana, da{' '}
                    {settings.company.name}". Dá para mudar depois em Configurações.
                </p>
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
                <ButtonRow>
                    <Button type="submit">Salvar e começar</Button>
                </ButtonRow>
            </Panel>
        </Backdrop>,
        document.body,
    );
};

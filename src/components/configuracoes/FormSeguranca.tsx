import { useState, type FormEvent } from 'react';
import { KeyRound, Lock, LockOpen, Save } from 'lucide-react';
import {
    bloquearAgora,
    conferirSenha,
    definirSenha,
    removerSenha,
    TAMANHO_MINIMO_SENHA,
    temSenha,
} from '../../services/senhaAcesso';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { TextField } from '../ui/TextField';
import { Form, FormActions, Saved } from './formStyles';
import { Text } from './PainelDados.styles';

type Erros = Partial<Record<'atual' | 'nova' | 'confirmacao', string>>;

export const FormSeguranca = () => {
    const [ativa, setAtiva] = useState(temSenha);
    const [atual, setAtual] = useState('');
    const [nova, setNova] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [erros, setErros] = useState<Erros>({});
    const [mensagem, setMensagem] = useState('');
    const [salvando, setSalvando] = useState(false);

    const limpar = () => {
        setAtual('');
        setNova('');
        setConfirmacao('');
    };

    const conferirAtual = async (): Promise<boolean> => {
        if (!ativa || (await conferirSenha(atual))) return true;
        setErros({ atual: 'A senha atual não confere.' });
        return false;
    };

    const salvar = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMensagem('');
        const proximos: Erros = {};
        if (nova.length < TAMANHO_MINIMO_SENHA)
            proximos.nova = `Use pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
        if (confirmacao !== nova) proximos.confirmacao = 'As duas senhas não são iguais.';
        setErros(proximos);
        if (Object.keys(proximos).length) return;
        setSalvando(true);
        try {
            if (!(await conferirAtual())) return;
            await definirSenha(nova);
            setMensagem(ativa ? 'Senha trocada.' : 'Senha criada. Ela será pedida ao abrir o Reconecta.');
            setAtiva(true);
            limpar();
        } catch {
            setErros({ nova: 'Não foi possível salvar a senha. Confira o armazenamento do navegador.' });
        } finally {
            setSalvando(false);
        }
    };

    const tirar = async () => {
        setMensagem('');
        try {
            if (!(await conferirAtual())) return;
            removerSenha();
        } catch {
            setErros({ atual: 'Não foi possível remover a senha.' });
            return;
        }
        setAtiva(false);
        limpar();
        setMensagem('Senha removida. O Reconecta abre sem pedir senha.');
    };

    return (
        <Form onSubmit={(event) => void salvar(event)} noValidate>
            <Text>
                {ativa
                    ? 'A senha é pedida sempre que o Reconecta é aberto numa aba nova deste navegador.'
                    : 'Crie uma senha para que ninguém veja os seus clientes ao usar este computador.'}{' '}
                Ela protege contra quem abre o computador por acaso. Os dados continuam guardados neste
                navegador sem criptografia, então use também a senha do Windows.
            </Text>
            <Notice $tone="warning">
                <p>
                    Não há como recuperar uma senha esquecida: seria preciso apagar os dados deste navegador.
                    Guarde uma cópia de segurança em “Privacidade e cópias”.
                </p>
            </Notice>

            {ativa && (
                <TextField
                    label="Senha atual"
                    type="password"
                    autoComplete="current-password"
                    icon={<KeyRound size={18} />}
                    value={atual}
                    error={erros.atual}
                    onChange={({ target }) => setAtual(target.value)}
                />
            )}
            <TextField
                label={ativa ? 'Nova senha' : 'Senha'}
                type="password"
                autoComplete="new-password"
                icon={<Lock size={18} />}
                hint={`Pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`}
                value={nova}
                error={erros.nova}
                onChange={({ target }) => setNova(target.value)}
            />
            <TextField
                label="Repita a senha"
                type="password"
                autoComplete="new-password"
                icon={<Lock size={18} />}
                value={confirmacao}
                error={erros.confirmacao}
                onChange={({ target }) => setConfirmacao(target.value)}
            />

            <FormActions>
                {mensagem && <Saved role="status">{mensagem}</Saved>}
                {ativa && (
                    <>
                        <Button $variant="ghost" onClick={() => void tirar()} disabled={!atual}>
                            <LockOpen size={18} aria-hidden="true" />
                            Tirar a senha
                        </Button>
                        <Button $variant="secondary" onClick={bloquearAgora}>
                            <Lock size={18} aria-hidden="true" />
                            Bloquear agora
                        </Button>
                    </>
                )}
                <Button type="submit" disabled={salvando}>
                    <Save size={18} aria-hidden="true" />
                    {ativa ? 'Trocar senha' : 'Criar senha'}
                </Button>
            </FormActions>
        </Form>
    );
};

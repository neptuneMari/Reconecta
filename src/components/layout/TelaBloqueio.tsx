import { useState, type FormEvent, type ReactNode } from 'react';
import { HeartHandshake, KeyRound, LogIn, Trash2 } from 'lucide-react';
import { apagarTudoERecomecar, conferirSenha, estaDesbloqueado } from '../../services/senhaAcesso';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { TextField } from '../ui/TextField';
import { Caixa, Esqueci, Fundo, Marca } from './TelaBloqueio.styles';

export const PortaoSenha = ({ children }: { children: ReactNode }) => {
    const [liberado, setLiberado] = useState(estaDesbloqueado);
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [conferindo, setConferindo] = useState(false);
    const [esqueceu, setEsqueceu] = useState(false);

    const [apagando, setApagando] = useState(false);
    const apagar = async () => {
        if (
            !window.confirm(
                'Excluir permanentemente os dados locais do Reconecta? Esta ação não pode ser desfeita.',
            )
        )
            return;
        setApagando(true);
        try {
            await apagarTudoERecomecar();
        } catch (error) {
            setErro(error instanceof Error ? error.message : 'Falha ao apagar os dados.');
        } finally {
            setApagando(false);
        }
    };
    if (liberado) return children;

    const entrar = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setConferindo(true);
        let certo = false;
        try {
            certo = await conferirSenha(senha);
        } catch {
            setErro('Não foi possível verificar a senha. Confira o armazenamento do navegador.');
            return;
        } finally {
            setConferindo(false);
        }
        if (certo) setLiberado(true);
        else {
            setErro('Senha incorreta. Tente de novo.');
            setSenha('');
        }
    };

    return (
        <Fundo>
            <Caixa onSubmit={(event) => void entrar(event)} noValidate aria-labelledby="bloqueio-titulo">
                <Marca aria-hidden="true">
                    <HeartHandshake size={28} />
                </Marca>
                <h1 id="bloqueio-titulo">Reconecta</h1>
                <p>Digite a senha de acesso deste computador para ver os seus clientes.</p>
                <TextField
                    label="Senha"
                    type="password"
                    autoComplete="current-password"
                    autoFocus
                    icon={<KeyRound size={18} />}
                    value={senha}
                    error={erro || undefined}
                    onChange={({ target }) => {
                        setSenha(target.value);
                        setErro('');
                    }}
                />
                <Button type="submit" disabled={!senha || conferindo}>
                    <LogIn size={18} aria-hidden="true" />
                    {conferindo ? 'Conferindo…' : 'Entrar'}
                </Button>

                {esqueceu ? (
                    <Notice $tone="danger" role="alert">
                        <p>
                            Sem servidor, não há como recuperar a senha. O único jeito é apagar os clientes e
                            as configurações deste navegador e começar de novo. A planilha do Excel, se você
                            conectou uma, continua intacta e pode ser importada depois.
                        </p>
                        <Button $variant="secondary" disabled={apagando} onClick={() => void apagar()}>
                            <Trash2 size={16} aria-hidden="true" />
                            Apagar tudo e recomeçar
                        </Button>
                    </Notice>
                ) : (
                    <Esqueci type="button" onClick={() => setEsqueceu(true)}>
                        Esqueci a senha
                    </Esqueci>
                )}
            </Caixa>
        </Fundo>
    );
};

import { useMemo, useState } from 'react';
import { Copy, Merge, X } from 'lucide-react';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import { useStoredState } from '../../hooks/useStoredState';
import { storageKey } from '../../services/storageNames';
import type { Cliente } from '../../types/cliente';
import { encontrarDuplicados, type GrupoDuplicado, type MotivoDuplicado } from '../../utils/duplicados';
import { formatNormalizedPhone } from '../../utils/telefone';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { PainelLateral } from '../ui/PainelLateral';
import { Aviso, Botoes, Grupo, Opcao, Topo, Vazio } from './Duplicados.styles';

const lerIgnorados = (saved: string | null): string[] => {
    try {
        const valor: unknown = JSON.parse(saved ?? '[]');
        return Array.isArray(valor) ? valor.filter((item): item is string => typeof item === 'string') : [];
    } catch {
        return [];
    }
};

const MOTIVOS: Record<MotivoDuplicado, string> = {
    telefone: 'mesmo telefone',
    'e-mail': 'mesmo e-mail',
    nome: 'mesmo nome',
};

const contato = ({ phone, email }: Cliente) =>
    [phone && formatNormalizedPhone(phone), email].filter(Boolean).join(' · ') || 'Sem telefone nem e-mail';

const GrupoParaRevisar = ({
    grupo,
    onJuntar,
    onIgnorar,
}: {
    grupo: GrupoDuplicado;
    onJuntar: (principal: Cliente, outros: Cliente[]) => void;
    onIgnorar: () => void;
}) => {
    const [principalId, setPrincipalId] = useState(grupo.clientes[0].id);
    const principal = grupo.clientes.find(({ id }) => id === principalId) ?? grupo.clientes[0];

    return (
        <Grupo>
            <legend>
                Parecem a mesma pessoa: {grupo.motivos.map((motivo) => MOTIVOS[motivo]).join(' e ')}
            </legend>
            {grupo.clientes.map((cliente) => (
                <Opcao key={cliente.id} $escolhido={cliente.id === principalId}>
                    <input
                        type="radio"
                        name={`principal-${grupo.chave}`}
                        checked={cliente.id === principalId}
                        onChange={() => setPrincipalId(cliente.id)}
                        aria-label={`Manter o cadastro de ${cliente.name}`}
                    />
                    <Avatar name={cliente.name} size={34} />
                    <span>
                        <strong>{cliente.name}</strong>
                        <small>{contato(cliente)}</small>
                        <small>
                            {cliente.status} ·{' '}
                            {cliente.history.length === 1
                                ? '1 registro no histórico'
                                : `${cliente.history.length} registros no histórico`}
                        </small>
                    </span>
                </Opcao>
            ))}
            <Botoes>
                <Button $variant="ghost" onClick={onIgnorar}>
                    <X size={16} aria-hidden="true" />
                    Não são a mesma pessoa
                </Button>
                <Button
                    onClick={() =>
                        onJuntar(
                            principal,
                            grupo.clientes.filter(({ id }) => id !== principal.id),
                        )
                    }
                >
                    <Merge size={16} aria-hidden="true" />
                    Juntar no cadastro marcado
                </Button>
            </Botoes>
        </Grupo>
    );
};

export const Duplicados = ({ clientes }: { clientes: Cliente[] }) => {
    const { merge } = useAcoesClientes();
    const [ignorados, setIgnorados] = useStoredState(storageKey('duplicados-ignorados'), lerIgnorados);
    const [aberto, setAberto] = useState(false);
    const grupos = useMemo(
        () => encontrarDuplicados(clientes).filter(({ chave }) => !ignorados.includes(chave)),
        [clientes, ignorados],
    );

    if (grupos.length === 0 && !aberto) return null;

    const total = grupos.reduce((soma, { clientes: membros }) => soma + membros.length, 0);

    return (
        <>
            {grupos.length > 0 && (
                <Aviso role="status">
                    <Copy size={20} aria-hidden="true" />
                    <span>
                        <strong>
                            {grupos.length === 1
                                ? '1 possível cadastro repetido'
                                : `${grupos.length} possíveis cadastros repetidos`}
                        </strong>{' '}
                        ({total} clientes com o mesmo nome ou e-mail).
                    </span>
                    <Button $variant="secondary" onClick={() => setAberto(true)}>
                        Revisar
                    </Button>
                </Aviso>
            )}
            {aberto && (
                <PainelLateral label="Cadastros repetidos" onClose={() => setAberto(false)}>
                    <Topo>
                        <div>
                            <h2>Cadastros repetidos</h2>
                            <p>
                                Marque o cadastro que fica. O que faltar nele vem dos outros, e o histórico de
                                todos é somado.
                            </p>
                        </div>
                        <Button $variant="ghost" onClick={() => setAberto(false)} aria-label="Fechar">
                            <X size={20} aria-hidden="true" />
                        </Button>
                    </Topo>
                    {grupos.length === 0 ? (
                        <Vazio>Pronto! Nenhum cadastro repetido para revisar.</Vazio>
                    ) : (
                        grupos.map((grupo) => (
                            <GrupoParaRevisar
                                key={grupo.chave}
                                grupo={grupo}
                                onJuntar={merge}
                                onIgnorar={() => setIgnorados((atuais) => [...atuais, grupo.chave])}
                            />
                        ))
                    )}
                </PainelLateral>
            )}
        </>
    );
};

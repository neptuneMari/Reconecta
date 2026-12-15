import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle, Phone, Target, UserPlus } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { Cliente } from '../../types/cliente';
import { getPrioridades, type MotivoPrioridade } from '../../utils/prioridades';
import { Avatar } from '../ui/Avatar';
import {
    Acao,
    Destaque,
    Icone,
    Item,
    Link,
    Lista,
    Motivo,
    Numero,
    Rodape,
    Texto,
    Topo,
    Vazio,
} from './MinhaPrioridade.styles';

const VISIVEIS = 5;

const ROTULO: Record<MotivoPrioridade, string> = {
    atrasado: 'Atrasado',
    hoje: 'Hoje',
    interessado: 'Interessado',
    semResposta: 'Sem resposta',
    ligar: 'Ligar',
};

interface MinhaPrioridadeProps {
    clientes: Cliente[];
    onContact: (cliente: Cliente) => void;
    onOpenCliente: (id: string) => void;
    onStartFila: () => void;
    onOpenAgenda: () => void;
}

export const MinhaPrioridade = ({
    clientes,
    onContact,
    onOpenCliente,
    onStartFila,
    onOpenAgenda,
}: MinhaPrioridadeProps) => {
    const { notifications } = useConfiguracoes().configuracoes;
    const { itens, pendentes } = useMemo(
        () => getPrioridades(clientes, notifications),
        [clientes, notifications],
    );
    const [todos, setTodos] = useState(false);
    const visiveis = todos ? itens : itens.slice(0, VISIVEIS);
    const escondidos = itens.length - visiveis.length;

    const resumo =
        itens.length === 0
            ? 'Nenhum retorno urgente.'
            : `${itens.length} ${itens.length === 1 ? 'cliente' : 'clientes'} para resolver, do mais urgente para o menos.`;

    return (
        <Destaque aria-labelledby="prioridade-title">
            <Topo>
                <Icone aria-hidden="true">
                    <Target size={24} />
                </Icone>
                <div>
                    <h2 id="prioridade-title">Minha prioridade hoje</h2>
                    <p>{resumo}</p>
                </div>
                {itens.length > 0 && (
                    <Acao $principal onClick={() => onContact(itens[0].cliente)}>
                        Começar pelo primeiro
                        <ArrowRight size={16} aria-hidden="true" />
                    </Acao>
                )}
            </Topo>

            {itens.length === 0 ? (
                <Vazio>
                    <CheckCircle2 size={22} aria-hidden="true" />
                    Tudo em dia! Nada atrasado nem combinado para hoje.
                </Vazio>
            ) : (
                <Lista>
                    {visiveis.map(({ cliente, motivo, titulo, detalhe }, index) => (
                        <Item key={cliente.id}>
                            <Numero aria-hidden="true">{index + 1}</Numero>
                            <Avatar name={cliente.name} size={38} />
                            <Texto>
                                <div>
                                    <button
                                        type="button"
                                        onClick={() => onOpenCliente(cliente.id)}
                                        aria-label={`Abrir ficha de ${cliente.name}`}
                                    >
                                        {cliente.name}
                                    </button>
                                    <Motivo $motivo={motivo}>{ROTULO[motivo]}</Motivo>
                                </div>
                                <small>
                                    {titulo} · {detalhe}
                                </small>
                            </Texto>
                            <Acao onClick={() => onContact(cliente)} aria-label={`Contatar ${cliente.name}`}>
                                {motivo === 'ligar' ? (
                                    <Phone size={16} aria-hidden="true" />
                                ) : (
                                    <MessageCircle size={16} aria-hidden="true" />
                                )}
                                <span>{motivo === 'ligar' ? 'Ligar' : 'Contatar'}</span>
                            </Acao>
                        </Item>
                    ))}
                </Lista>
            )}

            <Rodape>
                {escondidos > 0 && <Link onClick={() => setTodos(true)}>Mostrar mais {escondidos}</Link>}
                {todos && itens.length > VISIVEIS && (
                    <Link onClick={() => setTodos(false)}>Mostrar menos</Link>
                )}
                {pendentes > 0 ? (
                    <Link onClick={onStartFila}>
                        <UserPlus size={16} aria-hidden="true" />
                        {pendentes} {pendentes === 1 ? 'cliente novo espera' : 'clientes novos esperam'} o
                        primeiro contato
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                ) : (
                    <Link onClick={onOpenAgenda}>
                        Ver agenda
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                )}
            </Rodape>
        </Destaque>
    );
};

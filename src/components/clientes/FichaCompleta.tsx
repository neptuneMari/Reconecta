import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarHeart, Clock, MessageSquareReply, Phone, Send } from 'lucide-react';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import { formatarDuracao, resumirRelacionamento } from '../../utils/relacionamento';
import { Card } from '../ui/Card';
import { Colunas, Lateral, Numeros, Voltar } from './FichaCompleta.styles';
import { FormEdicaoCliente } from './FormEdicaoCliente';
import { CabecalhoFicha } from './ficha/CabecalhoFicha';
import { LinhaDoTempo } from './ficha/LinhaDoTempo';
import { ResumoFicha } from './ficha/ResumoFicha';
import { SecaoLigacao } from './ficha/SecaoLigacao';
import { SecaoObservacoes } from './ficha/SecaoObservacoes';
import { SecaoResposta } from './ficha/SecaoResposta';
import { SecaoRetorno } from './ficha/SecaoRetorno';
import { SecaoTags } from './ficha/SecaoTags';

interface FichaCompletaProps {
    cliente: Cliente;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onBack: () => void;
    initialEditing?: boolean;
    onEditingStarted?: () => void;
}

const clienteDesde = (iso: string) =>
    new Date(iso).toLocaleDateString('pt-BR', { month: '2-digit', year: 'numeric' });

export const FichaCompleta = ({
    cliente,
    isPhoneTaken,
    isEmailTaken,
    onBack,
    initialEditing = false,
    onEditingStarted,
}: FichaCompletaProps) => {
    const { edit } = useAcoesClientes();
    const [isEditing, setIsEditing] = useState(initialEditing);
    const resumo = useMemo(() => resumirRelacionamento(cliente), [cliente]);
    const isOptedOut = cliente.status === 'Não deseja contato';

    useEffect(() => {
        if (initialEditing) onEditingStarted?.();
    }, [initialEditing, onEditingStarted]);

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [cliente.id]);

    const numeros = [
        { icon: Send, label: 'Mensagens enviadas', valor: resumo.mensagens },
        { icon: MessageSquareReply, label: 'Respostas', valor: resumo.respostas },
        { icon: Phone, label: 'Ligações', valor: resumo.ligacoes },
        {
            icon: Clock,
            label: 'Tempo médio de resposta',
            valor: resumo.tempoMedioResposta === undefined ? '—' : formatarDuracao(resumo.tempoMedioResposta),
        },
        { icon: CalendarHeart, label: 'Cliente desde', valor: clienteDesde(cliente.createdAt) },
    ];

    return (
        <article aria-labelledby="client-title">
            <Voltar type="button" onClick={onBack}>
                <ArrowLeft size={16} aria-hidden="true" />
                Voltar para a lista
            </Voltar>

            <Card>
                <CabecalhoFicha
                    cliente={cliente}
                    isOptedOut={isOptedOut}
                    onClose={onBack}
                    onToggleEdit={() => setIsEditing((value) => !value)}
                />
                <ResumoFicha cliente={cliente} isOptedOut={isOptedOut} />
                {isEditing && (
                    <FormEdicaoCliente
                        cliente={cliente}
                        isPhoneTaken={isPhoneTaken}
                        isEmailTaken={isEmailTaken}
                        onSave={(changes) => {
                            edit(cliente.id, changes);
                            setIsEditing(false);
                        }}
                        onCancel={() => setIsEditing(false)}
                    />
                )}
            </Card>

            <Numeros aria-label="Números do relacionamento">
                {numeros.map(({ icon: Icon, label, valor }) => (
                    <li key={label}>
                        <span aria-hidden="true">
                            <Icon size={18} />
                        </span>
                        <div>
                            <small>{label}</small>
                            <strong>{valor}</strong>
                        </div>
                    </li>
                ))}
            </Numeros>

            <Colunas>
                <LinhaDoTempo cliente={cliente} />
                <Card>
                    <Lateral>
                        <SecaoResposta cliente={cliente} />
                        <SecaoRetorno cliente={cliente} isOptedOut={isOptedOut} />
                        {cliente.phone && !isOptedOut && (
                            <SecaoLigacao cliente={{ ...cliente, phone: cliente.phone }} />
                        )}
                        <SecaoTags cliente={cliente} />
                        <SecaoObservacoes cliente={cliente} />
                    </Lateral>
                </Card>
            </Colunas>
        </article>
    );
};

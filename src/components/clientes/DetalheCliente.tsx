import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import { Card } from '../ui/Card';
import { FormEdicaoCliente } from './FormEdicaoCliente';
import { CabecalhoFicha } from './ficha/CabecalhoFicha';
import { HistoricoFicha } from './ficha/HistoricoFicha';
import { ResumoFicha } from './ficha/ResumoFicha';
import { SecaoLigacao } from './ficha/SecaoLigacao';
import { SecaoObservacoes } from './ficha/SecaoObservacoes';
import { SecaoResposta } from './ficha/SecaoResposta';
import { SecaoRetorno } from './ficha/SecaoRetorno';
import { SecaoTags } from './ficha/SecaoTags';

interface DetalheClienteProps {
    cliente: Cliente;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onClose: () => void;
    initialEditing?: boolean;
    onEditingStarted?: () => void;
}

export const DetalheCliente = ({
    cliente,
    isPhoneTaken,
    isEmailTaken,
    onClose,
    initialEditing = false,
    onEditingStarted,
}: DetalheClienteProps) => {
    const { edit } = useAcoesClientes();
    const [isEditing, setIsEditing] = useState(initialEditing);

    useEffect(() => {
        if (initialEditing) onEditingStarted?.();
    }, [initialEditing, onEditingStarted]);
    const isOptedOut = cliente.status === 'Não deseja contato';

    return (
        <Card aria-labelledby="client-title">
            <CabecalhoFicha
                cliente={cliente}
                isOptedOut={isOptedOut}
                onClose={onClose}
                onToggleEdit={() => setIsEditing((value) => !value)}
            />

            <ResumoFicha cliente={cliente} isOptedOut={isOptedOut} />

            {isEditing && (
                <FormEdicaoCliente
                    cliente={cliente}
                    isPhoneTaken={isPhoneTaken}
                    isEmailTaken={isEmailTaken}
                    onSave={async (changes) => {
                        if (!(await edit(cliente.id, changes))) {
                            toast.error('Não foi possível salvar os dados.');
                            return;
                        }
                        toast.success('Dados do cliente atualizados.');
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            )}

            {cliente.phone && !isOptedOut && <SecaoLigacao cliente={{ ...cliente, phone: cliente.phone }} />}

            <SecaoResposta cliente={cliente} />
            <SecaoObservacoes cliente={cliente} />
            <SecaoRetorno cliente={cliente} isOptedOut={isOptedOut} />

            <SecaoTags cliente={cliente} />

            <HistoricoFicha cliente={cliente} />
        </Card>
    );
};

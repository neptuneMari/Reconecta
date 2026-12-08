import { useState } from 'react';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import { Card } from '../ui/Card';
import { Muted } from './DetalheCliente.styles';
import { FormEdicaoCliente } from './FormEdicaoCliente';
import { CabecalhoFicha } from './ficha/CabecalhoFicha';
import { HistoricoFicha } from './ficha/HistoricoFicha';
import { ResumoFicha } from './ficha/ResumoFicha';
import { SecaoLigacao } from './ficha/SecaoLigacao';
import { SecaoObservacoes } from './ficha/SecaoObservacoes';
import { SecaoResposta } from './ficha/SecaoResposta';
import { SecaoRetorno } from './ficha/SecaoRetorno';

interface DetalheClienteProps {
    cliente: Cliente;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onClose: () => void;
}

/** Ficha do cliente: junta as seções da pasta `ficha`. As ações vêm de `useAcoesClientes`. */
export const DetalheCliente = ({ cliente, isPhoneTaken, isEmailTaken, onClose }: DetalheClienteProps) => {
    const { edit } = useAcoesClientes();
    const [isEditing, setIsEditing] = useState(false);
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
                    onSave={(changes) => {
                        edit(cliente.id, changes);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            )}

            {cliente.phone && !isOptedOut && <SecaoLigacao cliente={{ ...cliente, phone: cliente.phone }} />}

            <SecaoResposta cliente={cliente} />
            <SecaoObservacoes cliente={cliente} />
            <SecaoRetorno cliente={cliente} isOptedOut={isOptedOut} />

            {cliente.tags?.length ? (
                <Muted>
                    Tags: <strong>{cliente.tags.join(' · ')}</strong>
                </Muted>
            ) : null}

            <HistoricoFicha cliente={cliente} />
        </Card>
    );
};

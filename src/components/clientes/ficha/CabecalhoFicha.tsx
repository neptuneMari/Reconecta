import { useState } from 'react';
import { Ban, Mail, MessageCircle, PencilLine, Trash2, X } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import type { Cliente } from '../../../types/cliente';
import { formatNormalizedPhone } from '../../../utils/telefone';
import { Avatar } from '../../ui/Avatar';
import { StatusBadge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { Actions, CloseButton, Header, Row } from '../DetalheCliente.styles';

type Confirmacao = 'optOut' | 'delete' | null;

interface CabecalhoFichaProps {
    cliente: Cliente;
    isOptedOut: boolean;
    onClose: () => void;
    onToggleEdit: () => void;
}

const getContatoBloqueado = ({ phone, email }: Cliente): string => {
    if (phone && email) return 'este número e este e-mail';
    return phone ? 'este número' : 'este e-mail';
};

/** Nome, contatos, status e as ações principais (contatar, editar, bloquear, excluir). */
export const CabecalhoFicha = ({ cliente, isOptedOut, onClose, onToggleEdit }: CabecalhoFichaProps) => {
    const { contact, optOut, remove } = useAcoesClientes();
    const [confirm, setConfirm] = useState<Confirmacao>(null);
    const usesEmail = cliente.preferredChannel === 'E-mail' || !cliente.phone;

    return (
        <>
            <Header>
                <Avatar name={cliente.name} />
                <div>
                    <h2 id="client-title">{cliente.name}</h2>
                    {cliente.phone && <p>{formatNormalizedPhone(cliente.phone)}</p>}
                    {cliente.email && <p>{cliente.email}</p>}
                    <div style={{ marginTop: 6 }}>
                        <StatusBadge $status={cliente.status}>{cliente.status}</StatusBadge>
                    </div>
                </div>
                <CloseButton $variant="ghost" onClick={onClose} aria-label="Fechar detalhes">
                    <X size={20} aria-hidden="true" />
                </CloseButton>
            </Header>

            <Actions>
                <Button $variant="whatsapp" $size="lg" onClick={() => contact(cliente)} disabled={isOptedOut}>
                    {usesEmail ? (
                        <Mail size={16} aria-hidden="true" />
                    ) : (
                        <MessageCircle size={16} aria-hidden="true" />
                    )}
                    {usesEmail
                        ? 'Contatar por e-mail'
                        : cliente.status === 'Pendente'
                          ? 'Iniciar contato'
                          : 'Continuar contato'}
                </Button>
                <Button $variant="secondary" onClick={onToggleEdit}>
                    <PencilLine size={16} aria-hidden="true" />
                    Editar dados
                </Button>
                {!isOptedOut && (
                    <Button $variant="ghost" onClick={() => setConfirm('optOut')}>
                        <Ban size={16} aria-hidden="true" />
                        Pediu para sair
                    </Button>
                )}
                <Button $variant="ghost" onClick={() => setConfirm('delete')}>
                    <Trash2 size={16} aria-hidden="true" />
                    Excluir
                </Button>
            </Actions>

            {confirm && (
                <Notice $tone="danger" role="alert">
                    <p>
                        {confirm === 'delete'
                            ? `Excluir ${cliente.name}? O cliente sai da lista e da planilha conectada. Você terá alguns segundos para desfazer.`
                            : `Bloquear novos contatos com ${cliente.name}? A ferramenta não vai permitir novos envios para ${getContatoBloqueado(cliente)}.`}
                    </p>
                    <Row>
                        <Button $variant="ghost" onClick={() => setConfirm(null)}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => {
                                if (confirm === 'delete') {
                                    remove(cliente.id);
                                    onClose();
                                } else optOut(cliente.id);
                                setConfirm(null);
                            }}
                        >
                            {confirm === 'delete' ? 'Sim, excluir' : 'Sim, bloquear'}
                        </Button>
                    </Row>
                </Notice>
            )}
        </>
    );
};

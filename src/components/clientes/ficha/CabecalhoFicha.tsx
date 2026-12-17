import { useState } from 'react';
import { Ban, Mail, MessageCircle, PencilLine, Trash2, Unlock, UserX, X } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import type { Cliente } from '../../../types/cliente';
import { formatNormalizedPhone } from '../../../utils/telefone';
import { Avatar } from '../../ui/Avatar';
import { StatusBadge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { Actions, CloseButton, Header, Row } from '../DetalheCliente.styles';

type Confirmacao = 'optOut' | 'optIn' | 'delete' | 'recontact' | null;

interface CabecalhoFichaProps {
    cliente: Cliente;
    isOptedOut: boolean;
    onClose: () => void;
    hideClose?: boolean;
    onToggleEdit: () => void;
}

const getContatoBloqueado = ({ phone, email }: Cliente): string => {
    if (phone && email) return 'este número e este e-mail';
    return phone ? 'este número' : 'este e-mail';
};

const CONFIRMACOES: Record<
    NonNullable<Confirmacao>,
    { texto: (cliente: Cliente) => string; botao: string }
> = {
    delete: {
        texto: ({ name }) =>
            `Excluir ${name}? O cliente sai da lista e da planilha conectada. Você terá alguns segundos para desfazer.`,
        botao: 'Sim, excluir',
    },
    optOut: {
        texto: (cliente) =>
            `Bloquear novos contatos com ${cliente.name}? A ferramenta não vai permitir novos envios para ${getContatoBloqueado(cliente)}.`,
        botao: 'Sim, bloquear',
    },
    optIn: {
        texto: ({ name }) =>
            `Desbloquear ${name}? Faça isso só se o cliente pediu para voltar a receber mensagens. Ele volta para a lista de contatos e pode ser contatado de novo.`,
        botao: 'Sim, desbloquear',
    },
    recontact: {
        texto: ({ name }) =>
            `${name} foi marcado como lead não qualificado. Contatar mesmo assim? Se a proposta for enviada, ele volta para a lista de contatados.`,
        botao: 'Sim, contatar',
    },
};

export const CabecalhoFicha = ({
    cliente,
    isOptedOut,
    onClose,
    onToggleEdit,
    hideClose = false,
}: CabecalhoFichaProps) => {
    const { contact, optOut, optIn, remove, disqualify } = useAcoesClientes();
    const naoQualificado = cliente.status === 'Lead não qualificado';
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
                {!hideClose && (
                    <CloseButton $variant="ghost" onClick={onClose} aria-label="Fechar detalhes">
                        <X size={20} aria-hidden="true" />
                    </CloseButton>
                )}
            </Header>

            <Actions>
                <Button
                    $variant="whatsapp"
                    $size="lg"
                    onClick={() => (naoQualificado ? setConfirm('recontact') : contact(cliente))}
                    disabled={isOptedOut}
                >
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
                {isOptedOut ? (
                    <Button $variant="secondary" onClick={() => setConfirm('optIn')}>
                        <Unlock size={16} aria-hidden="true" />
                        Desbloquear contato
                    </Button>
                ) : (
                    <Button $variant="ghost" onClick={() => setConfirm('optOut')}>
                        <Ban size={16} aria-hidden="true" />
                        Pediu para sair
                    </Button>
                )}
                {!naoQualificado && !isOptedOut && (
                    <Button $variant="ghost" onClick={() => disqualify(cliente.id)}>
                        <UserX size={16} aria-hidden="true" />
                        Lead não qualificado
                    </Button>
                )}
                <Button $variant="ghost" onClick={() => setConfirm('delete')}>
                    <Trash2 size={16} aria-hidden="true" />
                    Excluir
                </Button>
            </Actions>

            {confirm && (
                <Notice
                    $tone={confirm === 'optOut' || confirm === 'delete' ? 'danger' : 'warning'}
                    role="alert"
                >
                    <p>{CONFIRMACOES[confirm].texto(cliente)}</p>
                    <Row>
                        <Button $variant="ghost" onClick={() => setConfirm(null)}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => {
                                if (confirm === 'delete') {
                                    remove(cliente.id);
                                    onClose();
                                } else if (confirm === 'optOut') optOut(cliente.id);
                                else if (confirm === 'optIn') optIn(cliente.id);
                                else contact(cliente);
                                setConfirm(null);
                            }}
                        >
                            {CONFIRMACOES[confirm].botao}
                        </Button>
                    </Row>
                </Notice>
            )}
        </>
    );
};

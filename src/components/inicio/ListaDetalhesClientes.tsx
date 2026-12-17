import { ChevronRight, Users, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Header, List, ClientButton, Footer } from './ListaDetalhesClientes.styles';

interface Props {
    title: string;
    description: string;
    clients: readonly { id: string; name: string }[];
    limit: number;
    onMore: () => void;
    onClose?: () => void;
    onOpen?: (id: string) => void;
}
export function ListaDetalhesClientes({
    title,
    description,
    clients,
    limit,
    onMore,
    onClose,
    onOpen,
}: Props) {
    return (
        <>
            <Header>
                <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                </div>
                {onClose && (
                    <Button $variant="ghost" onClick={onClose}>
                        <X size={16} aria-hidden="true" /> Fechar detalhes
                    </Button>
                )}
            </Header>
            {clients.length ? (
                <List>
                    {clients.slice(0, limit).map((client) => (
                        <li key={client.id}>
                            {onOpen ? (
                                <ClientButton
                                    $variant="secondary"
                                    onClick={() => onOpen(client.id)}
                                    title={client.name}
                                >
                                    <Users size={16} aria-hidden="true" />
                                    <span>{client.name}</span>
                                    <ChevronRight size={15} aria-hidden="true" />
                                </ClientButton>
                            ) : (
                                <span>{client.name}</span>
                            )}
                        </li>
                    ))}
                </List>
            ) : (
                <p>Nenhum cliente relacionado a este indicador.</p>
            )}
            <Footer>
                <span aria-live="polite">
                    {Math.min(limit, clients.length)} de {clients.length} clientes
                </span>
                {clients.length > limit && (
                    <Button $variant="secondary" onClick={onMore}>
                        Mostrar mais
                    </Button>
                )}
            </Footer>
        </>
    );
}

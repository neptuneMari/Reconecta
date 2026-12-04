import { useState } from 'react';
import { Ban, Mail, MessageCircle, PencilLine, Save, Trash2, UserCheck, X } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { EdicaoCliente } from '../../hooks/useClientes';
import { RESPOSTAS_CLIENTE, type RespostaCliente, type Cliente } from '../../types/cliente';
import { formatDateTime, formatRelativeTime, pluralize } from '../../utils/format';
import { countRetornos, isLimiteRetornosAtingido } from '../../utils/retornos';
import { formatNormalizedPhone } from '../../utils/telefone';
import { FormEdicaoCliente } from './FormEdicaoCliente';
import { EventIcon } from '../ui/EventIcon';
import { Avatar } from '../ui/Avatar';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Notice } from '../ui/Notice';
import { TextField } from '../ui/TextField';
import {
    Header,
    CloseButton,
    Actions,
    Section,
    Chips,
    Chip,
    Textarea,
    Row,
    Form,
    Timeline,
    Muted,
    SummaryGrid,
    SummaryItem,
} from './DetalheCliente.styles';

interface DetalheClienteProps {
    cliente: Cliente;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onClose: () => void;
    onContact: (cliente: Cliente) => void;
    onEdit: (id: string, changes: EdicaoCliente) => void;
    onSetResponse: (id: string, response: RespostaCliente, specialist?: string) => void;
    onOptOut: (id: string) => void;
    onDelete: (id: string) => void;
}

type Confirm = 'optOut' | 'delete' | null;

const toDateInput = (iso?: string): string => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const fromDateInput = (value: string): string | undefined => {
    if (!value) return undefined;
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day).toISOString();
};

export const DetalheCliente = ({
    cliente,
    isPhoneTaken,
    isEmailTaken,
    onClose,
    onContact,
    onEdit,
    onSetResponse,
    onOptOut,
    onDelete,
}: DetalheClienteProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [confirm, setConfirm] = useState<Confirm>(null);
    const [notes, setNotes] = useState(cliente.notes ?? '');
    const [isForwarding, setIsForwarding] = useState(false);
    const [specialist, setSpecialist] = useState(cliente.specialist ?? '');
    const [followUpDate, setFollowUpDate] = useState(toDateInput(cliente.nextFollowUpAt));
    const [today] = useState(() => toDateInput(new Date().toISOString()));
    const isOptedOut = cliente.status === 'Não deseja contato';
    const usesEmail = cliente.preferredChannel === 'E-mail' || !cliente.phone;
    const blockedContactLabel =
        cliente.phone && cliente.email
            ? 'este número e este e-mail'
            : cliente.phone
              ? 'este número'
              : 'este e-mail';
    const hasProposal = cliente.response !== undefined;
    const { notifications } = useConfiguracoes().configuracoes;
    const isFollowUpLimitReached = !isOptedOut && isLimiteRetornosAtingido(cliente, notifications);
    const followUps = countRetornos(cliente);
    const lastContact = [...cliente.history]
        .reverse()
        .find(({ type }) => type === 'whatsapp' || type === 'email');

    return (
        <Card aria-labelledby="client-title">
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
                <Button
                    $variant="whatsapp"
                    $size="lg"
                    onClick={() => onContact(cliente)}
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
                <Button $variant="secondary" onClick={() => setIsEditing((value) => !value)}>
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

            <SummaryGrid aria-label="Resumo do cliente">
                <SummaryItem>
                    <span>Último contato</span>
                    <strong>{lastContact ? formatDateTime(lastContact.date) : 'Nunca contatado'}</strong>
                </SummaryItem>
                <SummaryItem>
                    <span>Resposta atual</span>
                    <strong>{cliente.response ?? 'Ainda não enviada'}</strong>
                </SummaryItem>
                <SummaryItem>
                    <span>Cadastro</span>
                    <strong>{formatRelativeTime(cliente.createdAt)}</strong>
                </SummaryItem>
                {cliente.response === 'Aguardando resposta' && lastContact && (
                    <SummaryItem>
                        <span>Aguardando há</span>
                        <strong>{formatRelativeTime(lastContact.date)}</strong>
                    </SummaryItem>
                )}
            </SummaryGrid>

            {isFollowUpLimitReached && (
                <Notice $tone="warning">
                    <p>
                        <strong>Limite de retornos atingido.</strong> {cliente.name} já recebeu{' '}
                        {pluralize(followUps, 'retorno')} sem responder e saiu da fila de retorno. Só contate
                        de novo se houver um bom motivo.
                    </p>
                </Notice>
            )}

            {confirm && (
                <Notice $tone="danger" role="alert">
                    <p>
                        {confirm === 'delete'
                            ? `Excluir ${cliente.name}? O cliente sai da lista e da planilha conectada. Você terá alguns segundos para desfazer.`
                            : `Bloquear novos contatos com ${cliente.name}? A ferramenta não vai permitir novos envios para ${blockedContactLabel}.`}
                    </p>
                    <Row>
                        <Button $variant="ghost" onClick={() => setConfirm(null)}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => {
                                if (confirm === 'delete') onDelete(cliente.id);
                                else onOptOut(cliente.id);
                                setConfirm(null);
                            }}
                        >
                            {confirm === 'delete' ? 'Sim, excluir' : 'Sim, bloquear'}
                        </Button>
                    </Row>
                </Notice>
            )}

            {isEditing && (
                <FormEdicaoCliente
                    cliente={cliente}
                    isPhoneTaken={isPhoneTaken}
                    isEmailTaken={isEmailTaken}
                    onSave={(changes) => {
                        onEdit(cliente.id, changes);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            )}

            <Section aria-labelledby="response-title">
                <h3 id="response-title">Resposta do cliente</h3>
                {hasProposal ? (
                    <Chips role="group" aria-labelledby="response-title">
                        {RESPOSTAS_CLIENTE.map((response) => (
                            <Chip
                                key={response}
                                $active={cliente.response === response}
                                aria-pressed={cliente.response === response}
                                onClick={() => {
                                    if (response === 'Encaminhado ao especialista') setIsForwarding(true);
                                    else if (cliente.response !== response)
                                        onSetResponse(cliente.id, response);
                                }}
                            >
                                {response}
                            </Chip>
                        ))}
                    </Chips>
                ) : (
                    <Muted>Disponível depois que uma proposta for enviada.</Muted>
                )}

                {isForwarding && (
                    <Form
                        onSubmit={(event) => {
                            event.preventDefault();
                            onSetResponse(cliente.id, 'Encaminhado ao especialista', specialist);
                            setIsForwarding(false);
                        }}
                    >
                        <TextField
                            label="Nome do especialista (opcional)"
                            placeholder="Ex.: Carlos"
                            value={specialist}
                            onChange={({ target }) => setSpecialist(target.value)}
                            autoFocus
                        />
                        <Row>
                            <Button $variant="ghost" onClick={() => setIsForwarding(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit">
                                <UserCheck size={16} aria-hidden="true" />
                                Registrar encaminhamento
                            </Button>
                        </Row>
                    </Form>
                )}

                {cliente.specialist && !isForwarding && (
                    <Muted>
                        Especialista: <strong>{cliente.specialist}</strong>
                    </Muted>
                )}
            </Section>

            <Section>
                <h3>
                    <label htmlFor="client-notes">Observações</label>
                </h3>
                <Textarea
                    id="client-notes"
                    value={notes}
                    placeholder="Ex.: pediu para ligar em janeiro"
                    onChange={({ target }) => setNotes(target.value)}
                />
                <Row>
                    <Button
                        $variant="secondary"
                        disabled={notes === (cliente.notes ?? '')}
                        onClick={() => onEdit(cliente.id, { notes: notes.trim() || undefined })}
                    >
                        <Save size={16} aria-hidden="true" />
                        Salvar observação
                    </Button>
                </Row>
            </Section>

            <Section aria-labelledby="follow-up-title">
                <h3 id="follow-up-title">Agendar retorno</h3>
                {!isOptedOut && cliente.response === 'Aguardando resposta' ? (
                    <>
                        <TextField
                            label="Data do próximo contato"
                            type="date"
                            value={followUpDate}
                            min={today}
                            onChange={({ target }) => setFollowUpDate(target.value)}
                            hint="O app avisará quando chegar a data. O envio continua manual."
                        />
                        <Row>
                            <Button
                                $variant="secondary"
                                disabled={followUpDate === toDateInput(cliente.nextFollowUpAt)}
                                onClick={() =>
                                    onEdit(cliente.id, { nextFollowUpAt: fromDateInput(followUpDate) })
                                }
                            >
                                <Save size={16} aria-hidden="true" />
                                {followUpDate ? 'Salvar agendamento' : 'Remover agendamento'}
                            </Button>
                        </Row>
                    </>
                ) : (
                    <Muted>Disponível para clientes aguardando resposta após o envio de uma proposta.</Muted>
                )}
            </Section>

            {cliente.tags?.length ? (
                <Muted>
                    Tags: <strong>{cliente.tags.join(' · ')}</strong>
                </Muted>
            ) : null}

            <Section aria-labelledby="history-title">
                <h3 id="history-title">Histórico de contatos</h3>
                <Timeline>
                    {cliente.history.toReversed().map(({ id, type, description, date, message }) => (
                        <li key={id}>
                            <EventIcon type={type} size={16} />
                            <div>
                                <strong>{description}</strong>
                                <time dateTime={date}>{formatDateTime(date)}</time>
                                {message && (
                                    <details>
                                        <summary>Ver mensagem enviada</summary>
                                        <pre>{message}</pre>
                                    </details>
                                )}
                            </div>
                        </li>
                    ))}
                </Timeline>
            </Section>
        </Card>
    );
};

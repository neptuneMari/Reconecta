import { useState } from 'react';
import { Ban, Mail, MessageCircle, PencilLine, Save, Trash2, UserCheck, X } from 'lucide-react';
import { useSettings } from '../../context/useSettings';
import type { ClientEdit } from '../../hooks/useContactRecords';
import { CLIENT_RESPONSES, type ClientResponse, type ContactRecord } from '../../types/contact';
import { formatDateTime, formatRelativeTime, pluralize } from '../../utils/format';
import { countFollowUps, hasReachedFollowUpLimit } from '../../utils/followUps';
import { formatNormalizedPhone } from '../../utils/phone';
import { ClientEditForm } from './ClientEditForm';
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
} from './ClientDetail.styles';

interface ClientDetailProps {
    client: ContactRecord;
    isPhoneTaken: (phone: string, exceptId: string) => boolean;
    isEmailTaken: (email: string, exceptId: string) => boolean;
    onClose: () => void;
    onContact: (client: ContactRecord) => void;
    onEdit: (id: string, changes: ClientEdit) => void;
    onSetResponse: (id: string, response: ClientResponse, specialist?: string) => void;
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

export const ClientDetail = ({
    client,
    isPhoneTaken,
    isEmailTaken,
    onClose,
    onContact,
    onEdit,
    onSetResponse,
    onOptOut,
    onDelete,
}: ClientDetailProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [confirm, setConfirm] = useState<Confirm>(null);
    const [notes, setNotes] = useState(client.notes ?? '');
    const [isForwarding, setIsForwarding] = useState(false);
    const [specialist, setSpecialist] = useState(client.specialist ?? '');
    const [followUpDate, setFollowUpDate] = useState(toDateInput(client.nextFollowUpAt));
    const [today] = useState(() => toDateInput(new Date().toISOString()));
    const isOptedOut = client.status === 'Não deseja contato';
    const usesEmail = client.preferredChannel === 'E-mail' || !client.phone;
    const blockedContactLabel =
        client.phone && client.email
            ? 'este número e este e-mail'
            : client.phone
              ? 'este número'
              : 'este e-mail';
    const hasProposal = client.response !== undefined;
    const { notifications } = useSettings().settings;
    const isFollowUpLimitReached = !isOptedOut && hasReachedFollowUpLimit(client, notifications);
    const followUps = countFollowUps(client);
    const lastContact = [...client.history]
        .reverse()
        .find(({ type }) => type === 'whatsapp' || type === 'email');

    return (
        <Card aria-labelledby="client-title">
            <Header>
                <Avatar name={client.name} />
                <div>
                    <h2 id="client-title">{client.name}</h2>
                    {client.phone && <p>{formatNormalizedPhone(client.phone)}</p>}
                    {client.email && <p>{client.email}</p>}
                    <div style={{ marginTop: 6 }}>
                        <StatusBadge $status={client.status}>{client.status}</StatusBadge>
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
                    onClick={() => onContact(client)}
                    disabled={isOptedOut}
                >
                    {usesEmail ? (
                        <Mail size={16} aria-hidden="true" />
                    ) : (
                        <MessageCircle size={16} aria-hidden="true" />
                    )}
                    {usesEmail
                        ? 'Contatar por e-mail'
                        : client.status === 'Pendente'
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
                    <strong>{client.response ?? 'Ainda não enviada'}</strong>
                </SummaryItem>
                <SummaryItem>
                    <span>Cadastro</span>
                    <strong>{formatRelativeTime(client.createdAt)}</strong>
                </SummaryItem>
                {client.response === 'Aguardando resposta' && lastContact && (
                    <SummaryItem>
                        <span>Aguardando há</span>
                        <strong>{formatRelativeTime(lastContact.date)}</strong>
                    </SummaryItem>
                )}
            </SummaryGrid>

            {isFollowUpLimitReached && (
                <Notice $tone="warning">
                    <p>
                        <strong>Limite de retornos atingido.</strong> {client.name} já recebeu{' '}
                        {pluralize(followUps, 'retorno')} sem responder e saiu da fila de retorno. Só contate
                        de novo se houver um bom motivo.
                    </p>
                </Notice>
            )}

            {confirm && (
                <Notice $tone="danger" role="alert">
                    <p>
                        {confirm === 'delete'
                            ? `Excluir ${client.name}? O cliente sai da lista e da planilha conectada. Você terá alguns segundos para desfazer.`
                            : `Bloquear novos contatos com ${client.name}? A ferramenta não vai permitir novos envios para ${blockedContactLabel}.`}
                    </p>
                    <Row>
                        <Button $variant="ghost" onClick={() => setConfirm(null)}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => {
                                if (confirm === 'delete') onDelete(client.id);
                                else onOptOut(client.id);
                                setConfirm(null);
                            }}
                        >
                            {confirm === 'delete' ? 'Sim, excluir' : 'Sim, bloquear'}
                        </Button>
                    </Row>
                </Notice>
            )}

            {isEditing && (
                <ClientEditForm
                    client={client}
                    isPhoneTaken={isPhoneTaken}
                    isEmailTaken={isEmailTaken}
                    onSave={(changes) => {
                        onEdit(client.id, changes);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            )}

            <Section aria-labelledby="response-title">
                <h3 id="response-title">Resposta do cliente</h3>
                {hasProposal ? (
                    <Chips role="group" aria-labelledby="response-title">
                        {CLIENT_RESPONSES.map((response) => (
                            <Chip
                                key={response}
                                $active={client.response === response}
                                aria-pressed={client.response === response}
                                onClick={() => {
                                    if (response === 'Encaminhado ao especialista') setIsForwarding(true);
                                    else if (client.response !== response) onSetResponse(client.id, response);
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
                            onSetResponse(client.id, 'Encaminhado ao especialista', specialist);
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

                {client.specialist && !isForwarding && (
                    <Muted>
                        Especialista: <strong>{client.specialist}</strong>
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
                        disabled={notes === (client.notes ?? '')}
                        onClick={() => onEdit(client.id, { notes: notes.trim() || undefined })}
                    >
                        <Save size={16} aria-hidden="true" />
                        Salvar observação
                    </Button>
                </Row>
            </Section>

            <Section aria-labelledby="follow-up-title">
                <h3 id="follow-up-title">Agendar retorno</h3>
                {!isOptedOut && client.response === 'Aguardando resposta' ? (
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
                                disabled={followUpDate === toDateInput(client.nextFollowUpAt)}
                                onClick={() =>
                                    onEdit(client.id, { nextFollowUpAt: fromDateInput(followUpDate) })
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

            {client.tags?.length ? (
                <Muted>
                    Tags: <strong>{client.tags.join(' · ')}</strong>
                </Muted>
            ) : null}

            <Section aria-labelledby="history-title">
                <h3 id="history-title">Histórico de contatos</h3>
                <Timeline>
                    {client.history.toReversed().map(({ id, type, description, date, message }) => (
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

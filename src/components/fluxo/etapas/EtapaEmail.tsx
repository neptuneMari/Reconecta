import { lerBiblioteca } from '../../configuracoes/bibliotecaStorage';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Copy, Mail, Send } from 'lucide-react';
import { MOTIVOS_FALHA, type MotivoFalha } from '../../../config';
import { useConfiguracoes } from '../../../context/useConfiguracoes';
import {
    buildEmailHtml,
    canCopyFormattedText,
    copyFormattedText,
    isValidEmail,
    openEmailCompose,
    renderProposta,
} from '../../../utils/links';
import type { ModeloProposta } from '../../../types/configuracoes';
import { FieldGroup, NativeSelect, Preview } from '../../configuracoes/formStyles';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { PainelFluxo } from './PainelFluxo';
import { TextField } from '../../ui/TextField';
import { SugestaoEmail } from '../../ui/SugestaoEmail';
import { SeletorMotivoFalha } from './SeletorMotivoFalha';

type CopyState = 'in-link' | 'copied' | 'failed';

const EMAIL_RETORNO_ID = '__retorno__';

interface EtapaEmailProps {
    name: string;
    initialEmail?: string;
    isEmailOnly?: boolean;
    isFollowUp?: boolean;
    isOptedOut?: (email: string) => boolean;
    onSent: (email: string, proposalName: string) => void;
    onSkip: (reason: MotivoFalha) => void;
    onBack: () => void;
}

export const EtapaEmail = ({
    name,
    initialEmail,
    isEmailOnly = false,
    isFollowUp = false,
    isOptedOut,
    onSent,
    onSkip,
    onBack,
}: EtapaEmailProps) => {
    const { configuracoes, activeProposal } = useConfiguracoes();
    const [email, setEmail] = useState(initialEmail ?? '');
    const [proposalId, setProposalId] = useState(isFollowUp ? EMAIL_RETORNO_ID : activeProposal.id);
    const [error, setError] = useState<string>();
    const [isOpened, setIsOpened] = useState(false);
    const [isSkipping, setIsSkipping] = useState(false);
    const [reason, setReason] = useState<MotivoFalha>(MOTIVOS_FALHA[0]);
    const [isBlocked, setIsBlocked] = useState(false);
    const [copyState, setCopyState] = useState<CopyState>('in-link');

    const biblioteca = lerBiblioteca()
        .filter((m) => m.channel === 'E-mail')
        .map((m) => ({ id: `biblioteca:${m.id}`, name: m.name, subject: m.subject || '', body: m.body }));
    const modelos: ModeloProposta[] = isFollowUp
        ? [
              {
                  id: EMAIL_RETORNO_ID,
                  name: 'E-mail de retorno (mais curto)',
                  ...configuracoes.followUpEmail,
              },
              ...configuracoes.proposals,
          ]
        : [...configuracoes.proposals, ...biblioteca];
    const getModelo = () => modelos.find(({ id }) => id === proposalId) ?? activeProposal;
    const getContent = () => renderProposta(getModelo(), configuracoes.company, name);

    const preview = getContent();

    const copyBody = (body: string) => {
        copyFormattedText(buildEmailHtml(body, configuracoes.company.name), body).then(
            () => setCopyState('copied'),
            () => setCopyState('failed'),
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isValidEmail(email)) {
            setError('Digite um e-mail válido, ex.: cliente@email.com.');
            return;
        }

        if (isOptedOut?.(email)) {
            setIsBlocked(true);
            setIsOpened(false);
            return;
        }

        const content = getContent();
        if (!content.body.trim() || /\{\w+\}/.test(content.subject + content.body)) {
            setError('O modelo contém variáveis pendentes. Escolha outro modelo ou revise a biblioteca.');
            return;
        }
        openEmailCompose(email.trim(), content, configuracoes.emailProvider);
        setCopyState('in-link');
        setIsOpened(true);
    };

    return (
        <PainelFluxo
            title={isEmailOnly ? 'Enviar a proposta por e-mail' : 'Sem WhatsApp: enviar por e-mail'}
            description={
                isEmailOnly ? (
                    <>
                        A proposta para <strong>{name}</strong> será enviada por e-mail.
                    </>
                ) : (
                    <>
                        <strong>{name}</strong> não tem WhatsApp. A proposta será enviada por e-mail.
                    </>
                )
            }
        >
            <form onSubmit={handleSubmit} noValidate>
                <TextField
                    label="E-mail do cliente"
                    type="email"
                    inputMode="email"
                    placeholder="cliente@email.com"
                    icon={<Mail size={18} />}
                    value={email}
                    onChange={({ target }) => {
                        setEmail(target.value);
                        setError(undefined);
                        setIsOpened(false);
                        setIsBlocked(false);
                    }}
                    error={error}
                    autoComplete="off"
                    autoFocus={!initialEmail}
                />
                <SugestaoEmail
                    email={email}
                    onApply={(fixed) => {
                        setEmail(fixed);
                        setIsOpened(false);
                        setIsBlocked(false);
                    }}
                />

                {isFollowUp && (
                    <Notice $tone="warning">
                        <p>
                            <strong>E-mail de retorno:</strong> {name} já recebeu a proposta e ainda não
                            respondeu, por isso o e-mail é mais curto. Se preferir, escolha a proposta
                            completa abaixo.
                        </p>
                    </Notice>
                )}

                {modelos.length > 1 && (
                    <FieldGroup style={{ marginTop: 16 }}>
                        <label htmlFor="proposal-select">Modelo de e-mail</label>
                        <NativeSelect
                            id="proposal-select"
                            value={proposalId}
                            onChange={({ target }) => {
                                setProposalId(target.value);
                                setIsOpened(false);
                            }}
                        >
                            {modelos.map(({ id, name: proposalName }) => (
                                <option key={id} value={id}>
                                    {proposalName}
                                </option>
                            ))}
                        </NativeSelect>
                    </FieldGroup>
                )}

                <FieldGroup style={{ marginTop: 16 }}>
                    <strong>Prévia do e-mail</strong>
                    <Preview
                        aria-label="Prévia do e-mail"
                        style={{
                            background: 'light-dark(#F5F6F8, #1E2128)',
                            maxHeight: 260,
                            overflowY: 'auto',
                        }}
                    >
                        <strong>Assunto: {preview.subject}</strong>
                        {'\n\n'}
                        {preview.body}
                    </Preview>
                </FieldGroup>

                {isBlocked && (
                    <Notice $tone="danger" role="alert">
                        <p>
                            <strong>Este cliente pediu para não ser contatado.</strong> Por respeito à LGPD, a
                            ferramenta não permite um novo envio para este e-mail.
                        </p>
                    </Notice>
                )}

                {isOpened && (
                    <Notice $tone={copyState === 'failed' ? 'warning' : 'success'} role="status">
                        {copyState === 'in-link' && (
                            <p>
                                O e-mail foi aberto já preenchido, com destinatário, assunto e o texto da
                                proposta. Envie por lá e depois confirme abaixo.
                            </p>
                        )}
                        {copyState === 'copied' && (
                            <p>
                                Texto copiado. O e-mail aberto já traz a proposta; use a cópia só se precisar.
                            </p>
                        )}
                        {copyState === 'failed' && (
                            <p>
                                Não consegui copiar o texto, mas o e-mail aberto já traz a proposta no corpo.
                            </p>
                        )}
                        {canCopyFormattedText() && (
                            <Button $variant="ghost" onClick={() => copyBody(getContent().body)}>
                                <Copy size={16} aria-hidden="true" />
                                Copiar o texto (opcional)
                            </Button>
                        )}
                    </Notice>
                )}

                {isSkipping && <SeletorMotivoFalha value={reason} onChange={setReason} />}

                <ButtonRow>
                    {isSkipping ? (
                        <>
                            <Button $variant="ghost" onClick={() => setIsSkipping(false)}>
                                Cancelar
                            </Button>
                            <Button onClick={() => onSkip(reason)}>Registrar sem envio</Button>
                        </>
                    ) : (
                        <>
                            <Button $variant="ghost" onClick={onBack}>
                                <ArrowLeft size={18} aria-hidden="true" />
                                Voltar
                            </Button>
                            {!isEmailOnly && (
                                <Button $variant="ghost" onClick={() => setIsSkipping(true)}>
                                    Cliente sem e-mail
                                </Button>
                            )}
                            {isOpened ? (
                                <>
                                    <Button type="submit" $variant="secondary">
                                        Abrir de novo
                                    </Button>
                                    <Button
                                        $size="lg"
                                        onClick={() =>
                                            onSent(
                                                email.trim(),
                                                proposalId === EMAIL_RETORNO_ID
                                                    ? 'E-mail de retorno'
                                                    : getModelo().name,
                                            )
                                        }
                                    >
                                        <Check size={20} aria-hidden="true" />
                                        E-mail enviado
                                    </Button>
                                </>
                            ) : (
                                <Button type="submit" $size="lg" disabled={isBlocked}>
                                    <Send size={18} aria-hidden="true" />
                                    Abrir e-mail com a proposta
                                </Button>
                            )}
                        </>
                    )}
                </ButtonRow>
            </form>
        </PainelFluxo>
    );
};

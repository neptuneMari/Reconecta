import { ArrowLeft, Check, ExternalLink, Mail, Shuffle } from 'lucide-react';
import { useKeyDown } from '../../../hooks/useKeyDown';
import { formatNormalizedPhone } from '../../../utils/phone';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { StepCard } from '../../ui/StepCard';
import { Chat, Bubble, NoWrap, PreviewActions, Kbd, SectionLabel, Shortcuts } from './WhatsAppStep.styles';

export type TextInWhatsApp = 'none' | 'current' | 'outdated';

interface WhatsAppStepProps {
    name: string;
    phone: string;
    message: string;
    isFollowUp?: boolean;
    textInWhatsApp: TextInWhatsApp;
    warnings?: string[];
    sentToday?: number;
    dailyLimit?: number;
    onReopen: () => void;
    onRegenerate: () => void;
    onSent: () => void;
    onNoWhatsApp: () => void;
    onBack: () => void;
}

const isInteractiveTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName));

export const WhatsAppStep = ({
    name,
    phone,
    message,
    isFollowUp = false,
    textInWhatsApp,
    warnings = [],
    sentToday = 0,
    dailyLimit = 0,
    onReopen,
    onRegenerate,
    onSent,
    onNoWhatsApp,
    onBack,
}: WhatsAppStepProps) => {
    const isTextReady = textInWhatsApp === 'current';

    useKeyDown((event) => {
        if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
        if (isInteractiveTarget(event.target)) return;

        const actions: Record<string, () => void> = {
            enter: isTextReady ? onSent : onReopen,
            e: onNoWhatsApp,
        };
        const action = actions[event.key.toLowerCase()];
        if (!action) return;
        event.preventDefault();
        action();
    });

    return (
        <StepCard
            step={3}
            title="Tem WhatsApp?"
            description={
                <>
                    Abrimos a conversa com <strong>{name}</strong>{' '}
                    <NoWrap>({formatNormalizedPhone(phone)})</NoWrap>, ainda sem texto, só para conferir o
                    número.
                </>
            }
        >
            {warnings.map((warning) => (
                <Notice key={warning} $tone="warning" role="alert">
                    <p>{warning}</p>
                </Notice>
            ))}

            {isFollowUp && (
                <Notice $tone="warning">
                    <p>
                        <strong>Mensagem de retorno:</strong> {name} já recebeu a proposta e ainda não
                        respondeu, por isso a mensagem é mais curta e não repete a apresentação.
                    </p>
                </Notice>
            )}

            <Notice>
                <p>
                    <strong>Abriu a conversa?</strong> O cliente tem WhatsApp: escolha a mensagem abaixo e
                    clique em “Usar este texto no WhatsApp”.
                </p>
                <p>
                    <strong>Apareceu aviso de número inválido?</strong> O cliente não tem WhatsApp: clique em
                    “Sem WhatsApp”.
                </p>
            </Notice>

            <SectionLabel>Escolha a mensagem</SectionLabel>
            <Chat>
                <Bubble aria-label="Mensagem que será enviada">{message}</Bubble>
            </Chat>
            <PreviewActions>
                <Button $variant="ghost" onClick={onRegenerate}>
                    <Shuffle size={16} aria-hidden="true" />
                    Gerar outra versão
                </Button>
                <Button
                    $variant={isTextReady ? 'ghost' : 'whatsapp'}
                    onClick={onReopen}
                    aria-keyshortcuts={isTextReady ? undefined : 'Enter'}
                >
                    <ExternalLink size={16} aria-hidden="true" />
                    {isTextReady ? 'Abrir o WhatsApp de novo' : 'Usar este texto no WhatsApp'}
                    {!isTextReady && <Kbd aria-hidden="true">Enter</Kbd>}
                </Button>
            </PreviewActions>
            {textInWhatsApp === 'outdated' && (
                <Notice $tone="warning" role="status">
                    <p>
                        <strong>O texto mudou só aqui.</strong> O WhatsApp ainda está com o texto anterior.
                        Quando gostar de uma versão, clique em “Usar este texto no WhatsApp”.
                    </p>
                </Notice>
            )}
            {isTextReady && (
                <Notice $tone="success" role="status">
                    <p>
                        <strong>Texto colocado no WhatsApp.</strong> Aperte Enviar lá e depois clique em
                        “Mensagem enviada”.
                    </p>
                </Notice>
            )}

            <ButtonRow>
                <Button $variant="ghost" onClick={onBack}>
                    <ArrowLeft size={18} aria-hidden="true" />
                    Voltar
                </Button>
                <Button $variant="secondary" onClick={onNoWhatsApp} aria-keyshortcuts="E">
                    <Mail size={18} aria-hidden="true" />
                    Sem WhatsApp → e-mail
                    <Kbd aria-hidden="true">E</Kbd>
                </Button>
                <Button
                    $variant="whatsapp"
                    $size="lg"
                    onClick={onSent}
                    disabled={textInWhatsApp !== 'current'}
                    aria-keyshortcuts={isTextReady ? 'Enter' : undefined}
                >
                    <Check size={20} aria-hidden="true" />
                    Mensagem enviada
                    {isTextReady && <Kbd aria-hidden="true">Enter</Kbd>}
                </Button>
            </ButtonRow>
            <Shortcuts>
                Atalhos: <strong>Enter</strong> = usar este texto e, depois, mensagem enviada ·{' '}
                <strong>E</strong> = sem WhatsApp.
                {dailyLimit > 0 && ` · Mensagens hoje: ${sentToday} de ${dailyLimit}.`}
            </Shortcuts>
        </StepCard>
    );
};

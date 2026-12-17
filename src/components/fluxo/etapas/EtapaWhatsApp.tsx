import { FieldGroup, NativeSelect } from '../../configuracoes/formStyles';
import { ArrowLeft, Check, ExternalLink, Shuffle, UserX } from 'lucide-react';
import { useKeyDown } from '../../../hooks/useKeyDown';
import { formatNormalizedPhone } from '../../../utils/telefone';
import { Button, ButtonRow } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { PainelFluxo } from './PainelFluxo';
import { Chat, Bubble, NoWrap, PreviewActions, Kbd, SectionLabel, Shortcuts } from './EtapaWhatsApp.styles';

export type TextInWhatsApp = 'none' | 'current' | 'outdated';

interface EtapaWhatsAppProps {
    name: string;
    phone: string;
    message: string;
    libraryOptions?: { id: string; name: string; text: string }[];
    onSelectModel?: (text: string) => void;
    isFollowUp?: boolean;
    isVerified?: boolean;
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

export const EtapaWhatsApp = ({
    name,
    phone,
    message,
    libraryOptions = [],
    onSelectModel,
    isFollowUp = false,
    isVerified = false,
    textInWhatsApp,
    warnings = [],
    sentToday = 0,
    dailyLimit = 0,
    onReopen,
    onRegenerate,
    onSent,
    onNoWhatsApp,
    onBack,
}: EtapaWhatsAppProps) => {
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
        <PainelFluxo
            title={isVerified ? 'Mensagem no WhatsApp' : 'Tem WhatsApp?'}
            description={
                isVerified ? (
                    <>
                        O WhatsApp de <strong>{name}</strong>{' '}
                        <NoWrap>({formatNormalizedPhone(phone)})</NoWrap> já foi confirmado no contato
                        anterior. É só escolher a mensagem.
                    </>
                ) : (
                    <>
                        Abrimos a conversa com <strong>{name}</strong>{' '}
                        <NoWrap>({formatNormalizedPhone(phone)})</NoWrap>, ainda sem texto, só para conferir o
                        número.
                    </>
                )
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

            {!isVerified && (
                <Notice>
                    <p>
                        <strong>A conversa abriu?</strong> Escolha a mensagem e use no WhatsApp.{' '}
                        <strong>Apareceu “número inválido”?</strong> Clique em “Não tem WhatsApp”.
                    </p>
                </Notice>
            )}

            <SectionLabel>Escolha a mensagem</SectionLabel>
            {!isFollowUp && libraryOptions.length > 0 && (
                <FieldGroup>
                    <label htmlFor="wa-library">Modelo da biblioteca</label>
                    <NativeSelect
                        id="wa-library"
                        value={libraryOptions.find((m) => m.text === message)?.id ?? ''}
                        onChange={(e) => {
                            const model = libraryOptions.find((m) => m.id === e.target.value);
                            if (model) onSelectModel?.(model.text);
                        }}
                    >
                        <option value="">Mensagem gerada</option>
                        {libraryOptions.map((m) => (
                            <option key={m.id} value={m.id}>
                                {m.name}
                            </option>
                        ))}
                    </NativeSelect>
                </FieldGroup>
            )}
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
                    <UserX size={18} aria-hidden="true" />
                    Não tem WhatsApp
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
                <strong>E</strong> = não tem WhatsApp.
                {dailyLimit > 0 && ` · Mensagens hoje: ${sentToday} de ${dailyLimit}.`}
            </Shortcuts>
        </PainelFluxo>
    );
};

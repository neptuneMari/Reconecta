import { lerBiblioteca } from '../configuracoes/bibliotecaStorage';
import { buildTemplateVars, renderTemplate } from '../../utils/template';
import { getFirstName } from '../../utils/mensagens';
import { useRef, useState, type ReactNode } from 'react';
import { UserPlus } from 'lucide-react';
import { MOTIVOS_FALHA, OPT_OUT_REASON } from '../../config';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { useFluxoContato, type EscolhaContato, type FlowPrefill } from '../../hooks/useFluxoContato';
import type { TentativaContato, Cliente, FlowStep } from '../../types/cliente';
import { openWhatsApp } from '../../utils/links';
import { generateMensagemRetorno, generateMensagemWhatsApp } from '../../utils/mensagens';
import { hasProposta, isWhatsAppConfirmado } from '../../utils/retornos';
import { getAvisosEnvio } from '../../utils/envio';
import { IconTile } from '../ui/Card';
import { Stepper } from '../ui/Stepper';
import { Body, Card, Header, Heading } from './FluxoContato.styles';
import { EtapaContato } from './etapas/EtapaContato';
import { EtapaEmail } from './etapas/EtapaEmail';
import { EtapaNome } from './etapas/EtapaNome';
import { EtapaSemWhatsApp } from './etapas/EtapaSemWhatsApp';
import { EtapaWhatsApp, type TextInWhatsApp } from './etapas/EtapaWhatsApp';

interface FluxoContatoProps {
    prefill?: FlowPrefill;
    findByPhone: (phone: string) => Cliente | undefined;
    isOptedOut: (phone: string) => boolean;
    findByEmail?: (email: string) => Cliente | undefined;
    isEmailOptedOut?: (email: string) => boolean;
    onAttempt: (attempt: TentativaContato, previous?: Cliente) => void;
    onFinish?: () => void;
    sentToday?: number;
}

type AttemptResult = Pick<
    TentativaContato,
    | 'hasWhatsApp'
    | 'email'
    | 'channel'
    | 'status'
    | 'failureReason'
    | 'messageCategory'
    | 'proposalTemplateName'
>;

const STEP_NUMBERS: Record<FlowStep, number> = {
    name: 1,
    contact: 2,
    whatsapp: 3,
    'no-whatsapp': 3,
    email: 3,
};

const NO_WHATSAPP_NO_EMAIL = MOTIVOS_FALHA[0];

const getMessageCategory = (
    channel: TentativaContato['channel'],
    isFollowUp: boolean,
): TentativaContato['messageCategory'] => {
    const categories: Record<TentativaContato['channel'], TentativaContato['messageCategory']> = {
        WhatsApp: isFollowUp ? 'Retorno' : 'Primeiro contato',
        'E-mail': 'Proposta por e-mail',
        Nenhum: undefined,
    };
    return categories[channel];
};

export const FluxoContato = ({
    prefill,
    findByPhone,
    isOptedOut,
    findByEmail,
    isEmailOptedOut,
    onAttempt,
    onFinish,
    sentToday = 0,
}: FluxoContatoProps) => {
    const { configuracoes } = useConfiguracoes();
    const { state, dispatch } = useFluxoContato(prefill);
    const { step, name, mode, phone, email, message } = state;
    const [openedMessage, setOpenedMessage] = useState('');
    const lastMessageRef = useRef<string>(undefined);
    const [isRecontato] = useState(() =>
        Boolean(
            (prefill?.phone && findByPhone(prefill.phone)) ||
            (prefill?.email && findByEmail?.(prefill.email)),
        ),
    );

    const hasWhatsAppAposEmail = (sentTo: string): boolean =>
        phone ? false : Boolean(findByEmail?.(sentTo)?.hasWhatsApp);

    const isFollowUpFor = (targetPhone: string) => hasProposta(findByPhone(targetPhone));
    const temWhatsAppConfirmado = (targetPhone: string) => isWhatsAppConfirmado(findByPhone(targetPhone));

    const createMessage = (targetPhone: string): string => {
        const followUp = isFollowUpFor(targetPhone)
            ? generateMensagemRetorno(
                  name,
                  configuracoes.followUpMessages,
                  configuracoes.company,
                  lastMessageRef.current,
              )
            : '';
        const next =
            followUp ||
            generateMensagemWhatsApp(
                name,
                configuracoes.messages,
                configuracoes.company,
                lastMessageRef.current,
            );
        lastMessageRef.current = next;
        return next;
    };

    const openInWhatsApp = (targetPhone: string, text: string) => {
        openWhatsApp(targetPhone, text, configuracoes.whatsappTarget);
        setOpenedMessage(text);
    };

    const continueWith = (choice: EscolhaContato) => {
        if (choice.mode === 'email') {
            dispatch({ type: 'START_EMAIL', ...choice });
            return;
        }

        if (!temWhatsAppConfirmado(choice.phone)) openInWhatsApp(choice.phone, '');
        dispatch({ type: 'START_WHATSAPP', ...choice, message: createMessage(choice.phone) });
    };

    const save = (result: AttemptResult) => {
        const savedEmail = result.email ?? (email || undefined);
        const previous = phone ? findByPhone(phone) : savedEmail ? findByEmail?.(savedEmail) : undefined;

        onAttempt(
            {
                name,
                ...(phone && { phone }),
                message: result.channel === 'WhatsApp' ? openedMessage : '',
                messageCategory: getMessageCategory(result.channel, isFollowUpFor(phone)),
                ...result,
                ...(savedEmail && { email: savedEmail }),
            },
            previous,
        );

        dispatch({ type: 'RESET' });
        setOpenedMessage('');
        onFinish?.();
    };

    const goBack = () => dispatch({ type: 'BACK' });

    const textInWhatsApp: TextInWhatsApp =
        openedMessage === '' ? 'none' : openedMessage === message ? 'current' : 'outdated';

    const libraryOptions =
        step === 'whatsapp'
            ? lerBiblioteca()
                  .filter((m) => m.channel === 'WhatsApp')
                  .map((m) => ({
                      id: m.id,
                      name: m.name,
                      text: renderTemplate(
                          m.body,
                          buildTemplateVars(configuracoes.company, getFirstName(name)),
                      ),
                  }))
                  .filter((m) => m.text.trim() && !/\{\w+\}/.test(m.text))
            : [];
    const screens: Record<FlowStep, () => ReactNode> = {
        name: () => (
            <EtapaNome initialName={name} onSubmit={(value) => dispatch({ type: 'SET_NAME', name: value })} />
        ),
        contact: () => (
            <EtapaContato
                name={name}
                isRecontato={isRecontato}
                initial={{ mode, phone, email }}
                findByPhone={findByPhone}
                isOptedOut={isOptedOut}
                isEmailOptedOut={isEmailOptedOut}
                onContinue={continueWith}
                onBack={goBack}
            />
        ),
        whatsapp: () => (
            <EtapaWhatsApp
                name={name}
                phone={phone}
                message={message}
                libraryOptions={libraryOptions}
                onSelectModel={(text) => dispatch({ type: 'CHANGE_MESSAGE', message: text })}
                isFollowUp={isFollowUpFor(phone) && configuracoes.followUpMessages.length > 0}
                isVerified={temWhatsAppConfirmado(phone)}
                textInWhatsApp={textInWhatsApp}
                warnings={getAvisosEnvio(sentToday, configuracoes.notifications)}
                sentToday={sentToday}
                dailyLimit={configuracoes.notifications.dailyLimit}
                onReopen={() => openInWhatsApp(phone, message)}
                onRegenerate={() => dispatch({ type: 'CHANGE_MESSAGE', message: createMessage(phone) })}
                onSent={() => save({ hasWhatsApp: true, channel: 'WhatsApp', status: 'WhatsApp enviado' })}
                onNoWhatsApp={() => dispatch({ type: 'NO_WHATSAPP' })}
                onBack={goBack}
            />
        ),
        'no-whatsapp': () => (
            <EtapaSemWhatsApp
                name={name}
                email={email}
                onUseEmail={() => dispatch({ type: 'USE_EMAIL' })}
                onSkip={() =>
                    save({
                        hasWhatsApp: false,
                        channel: 'Nenhum',
                        status: 'Sem contato',
                        failureReason: NO_WHATSAPP_NO_EMAIL,
                    })
                }
                onBack={goBack}
            />
        ),
        email: () => (
            <EtapaEmail
                name={name}
                isEmailOnly={!phone}
                isFollowUp={hasProposta(
                    phone ? findByPhone(phone) : email ? findByEmail?.(email) : undefined,
                )}
                initialEmail={email || (phone ? findByPhone(phone)?.email : undefined)}
                isOptedOut={isEmailOptedOut}
                onSent={(sentTo, proposalTemplateName) =>
                    save({
                        hasWhatsApp: hasWhatsAppAposEmail(sentTo),
                        email: sentTo,
                        channel: 'E-mail',
                        status: 'E-mail enviado',
                        messageCategory: 'Proposta por e-mail',
                        proposalTemplateName,
                    })
                }
                onSkip={(reason) =>
                    save({
                        hasWhatsApp: hasWhatsAppAposEmail(email),
                        channel: 'Nenhum',
                        status: reason === OPT_OUT_REASON ? 'Não deseja contato' : 'Sem contato',
                        failureReason: reason,
                    })
                }
                onBack={goBack}
            />
        ),
    };

    return (
        <Card id="cadastro" aria-labelledby="flow-title">
            <Header>
                <Heading>
                    <IconTile $tone="soft">
                        <UserPlus size={22} aria-hidden="true" />
                    </IconTile>
                    <div>
                        <h2 id="flow-title">
                            {isRecontato ? `Novo contato com ${name}` : 'Cadastrar cliente'}
                        </h2>
                        <p>Recontato pelo WhatsApp ou por e-mail</p>
                    </div>
                </Heading>
                <Stepper current={STEP_NUMBERS[step]} />
            </Header>
            <Body>{screens[step]()}</Body>
        </Card>
    );
};

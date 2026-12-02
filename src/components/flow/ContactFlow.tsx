import { useRef, useState, type ReactNode } from 'react';
import { UserPlus } from 'lucide-react';
import { FAILURE_REASONS, OPT_OUT_REASON } from '../../config';
import { useSettings } from '../../context/useSettings';
import { useContactFlow, type ContactChoice, type FlowPrefill } from '../../hooks/useContactFlow';
import type { ContactAttempt, ContactRecord, FlowStep } from '../../types/contact';
import { openWhatsApp } from '../../utils/links';
import { generateFollowUpMessage, generateWhatsAppMessage } from '../../utils/messages';
import { hasReceivedProposal } from '../../utils/followUps';
import { getSendWarnings } from '../../utils/sending';
import { IconTile } from '../ui/Card';
import { Stepper } from '../ui/Stepper';
import { Body, Card, Header, Heading } from './ContactFlow.styles';
import { ContactStep } from './steps/ContactStep';
import { EmailStep } from './steps/EmailStep';
import { NameStep } from './steps/NameStep';
import { NoWhatsAppStep } from './steps/NoWhatsAppStep';
import { WhatsAppStep, type TextInWhatsApp } from './steps/WhatsAppStep';

interface ContactFlowProps {
    prefill?: FlowPrefill;
    findByPhone: (phone: string) => ContactRecord | undefined;
    isOptedOut: (phone: string) => boolean;
    findByEmail?: (email: string) => ContactRecord | undefined;
    isEmailOptedOut?: (email: string) => boolean;
    onAttempt: (attempt: ContactAttempt, previous?: ContactRecord) => void;
    onFinish?: () => void;
    sentToday?: number;
}

type AttemptResult = Pick<
    ContactAttempt,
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

const NO_WHATSAPP_NO_EMAIL = FAILURE_REASONS[0];

const getMessageCategory = (
    channel: ContactAttempt['channel'],
    isFollowUp: boolean,
): ContactAttempt['messageCategory'] => {
    const categories: Record<ContactAttempt['channel'], ContactAttempt['messageCategory']> = {
        WhatsApp: isFollowUp ? 'Retorno' : 'Primeiro contato',
        'E-mail': 'Proposta por e-mail',
        Nenhum: undefined,
    };
    return categories[channel];
};

export const ContactFlow = ({
    prefill,
    findByPhone,
    isOptedOut,
    findByEmail,
    isEmailOptedOut,
    onAttempt,
    onFinish,
    sentToday = 0,
}: ContactFlowProps) => {
    const { settings } = useSettings();
    const { state, dispatch } = useContactFlow(prefill);
    const { step, name, mode, phone, email, message } = state;
    const [openedMessage, setOpenedMessage] = useState('');
    const lastMessageRef = useRef<string>(undefined);

    const isFollowUpFor = (targetPhone: string) => hasReceivedProposal(findByPhone(targetPhone));

    const createMessage = (targetPhone: string): string => {
        const followUp = isFollowUpFor(targetPhone)
            ? generateFollowUpMessage(
                  name,
                  settings.followUpMessages,
                  settings.company,
                  lastMessageRef.current,
              )
            : '';
        const next =
            followUp ||
            generateWhatsAppMessage(name, settings.messages, settings.company, lastMessageRef.current);
        lastMessageRef.current = next;
        return next;
    };

    const openInWhatsApp = (targetPhone: string, text: string) => {
        openWhatsApp(targetPhone, text, settings.whatsappTarget);
        setOpenedMessage(text);
    };

    const continueWith = (choice: ContactChoice) => {
        if (choice.mode === 'email') {
            dispatch({ type: 'START_EMAIL', ...choice });
            return;
        }

        openInWhatsApp(choice.phone, '');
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

    const screens: Record<FlowStep, () => ReactNode> = {
        name: () => (
            <NameStep initialName={name} onSubmit={(value) => dispatch({ type: 'SET_NAME', name: value })} />
        ),
        contact: () => (
            <ContactStep
                name={name}
                initial={{ mode, phone, email }}
                findByPhone={findByPhone}
                isOptedOut={isOptedOut}
                isEmailOptedOut={isEmailOptedOut}
                onContinue={continueWith}
                onBack={goBack}
            />
        ),
        whatsapp: () => (
            <WhatsAppStep
                name={name}
                phone={phone}
                message={message}
                isFollowUp={isFollowUpFor(phone) && settings.followUpMessages.length > 0}
                textInWhatsApp={textInWhatsApp}
                warnings={getSendWarnings(sentToday, settings.notifications)}
                sentToday={sentToday}
                dailyLimit={settings.notifications.dailyLimit}
                onReopen={() => openInWhatsApp(phone, message)}
                onRegenerate={() => dispatch({ type: 'CHANGE_MESSAGE', message: createMessage(phone) })}
                onSent={() => save({ hasWhatsApp: true, channel: 'WhatsApp', status: 'WhatsApp enviado' })}
                onNoWhatsApp={() => dispatch({ type: 'NO_WHATSAPP' })}
                onBack={goBack}
            />
        ),
        'no-whatsapp': () => (
            <NoWhatsAppStep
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
            <EmailStep
                name={name}
                isEmailOnly={!phone}
                initialEmail={email || (phone ? findByPhone(phone)?.email : undefined)}
                isOptedOut={isEmailOptedOut}
                onSent={(sentTo, proposalTemplateName) =>
                    save({
                        hasWhatsApp: false,
                        email: sentTo,
                        channel: 'E-mail',
                        status: 'E-mail enviado',
                        messageCategory: 'Proposta por e-mail',
                        proposalTemplateName,
                    })
                }
                onSkip={(reason) =>
                    save({
                        hasWhatsApp: false,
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
                        <h2 id="flow-title">Cadastrar cliente</h2>
                        <p>Recontato pelo WhatsApp ou por e-mail</p>
                    </div>
                </Heading>
                <Stepper current={STEP_NUMBERS[step]} />
            </Header>
            <Body>{screens[step]()}</Body>
        </Card>
    );
};

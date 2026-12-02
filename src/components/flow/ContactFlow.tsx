import { useRef, useState } from 'react';
import { OPT_OUT_REASON } from '../../config';
import { useSettings } from '../../context/useSettings';
import { useContactFlow, type FlowPrefill } from '../../hooks/useContactFlow';
import type { ContactAttempt, ContactRecord } from '../../types/contact';
import { openWhatsApp } from '../../utils/links';
import { generateFollowUpMessage, generateWhatsAppMessage } from '../../utils/messages';
import { hasReceivedProposal } from '../../utils/followUps';
import { getSendWarnings } from '../../utils/sending';
import { DoneStep } from './steps/DoneStep';
import { EmailStep } from './steps/EmailStep';
import { NameStep } from './steps/NameStep';
import { PhoneStep } from './steps/PhoneStep';
import { WhatsAppStep, type TextInWhatsApp } from './steps/WhatsAppStep';

interface ContactFlowProps {
    prefill?: FlowPrefill;
    nextLabel?: string;
    isSpreadsheetConnected: boolean;
    findByPhone: (phone: string) => ContactRecord | undefined;
    isOptedOut: (phone: string) => boolean;
    onAttempt: (attempt: ContactAttempt) => void;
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

export const ContactFlow = ({
    prefill,
    nextLabel,
    isSpreadsheetConnected,
    findByPhone,
    isOptedOut,
    onAttempt,
    onFinish,
    sentToday = 0,
}: ContactFlowProps) => {
    const { settings } = useSettings();
    const { state, dispatch } = useContactFlow(prefill);
    const { step, name, phone, message } = state;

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

    const [openedMessage, setOpenedMessage] = useState('');

    const openInWhatsApp = (targetPhone: string, text: string) => {
        openWhatsApp(targetPhone, text, settings.whatsappTarget);
        setOpenedMessage(text);
    };

    const handleCheck = (normalizedPhone: string) => {
        openInWhatsApp(normalizedPhone, '');
        dispatch({ type: 'START_WHATSAPP', phone: normalizedPhone, message: createMessage(normalizedPhone) });
    };

    const handleRegenerate = () => {
        dispatch({ type: 'CHANGE_MESSAGE', message: createMessage(phone) });
    };

    const save = (result: AttemptResult) => {
        onAttempt({
            name,
            phone,
            message: result.channel === 'WhatsApp' ? openedMessage : '',
            messageCategory:
                result.channel === 'WhatsApp'
                    ? isFollowUpFor(phone)
                        ? 'Retorno'
                        : 'Primeiro contato'
                    : result.channel === 'E-mail'
                      ? 'Proposta por e-mail'
                      : undefined,
            ...result,
        });
        dispatch({ type: 'FINISH' });
    };

    const goBack = () => dispatch({ type: 'BACK' });

    const textInWhatsApp: TextInWhatsApp =
        openedMessage === '' ? 'none' : openedMessage === message ? 'current' : 'outdated';

    switch (step) {
        case 'name':
            return (
                <NameStep
                    initialName={name}
                    onSubmit={(value) => dispatch({ type: 'SET_NAME', name: value })}
                />
            );
        case 'phone':
            return (
                <PhoneStep
                    name={name}
                    initialPhone={phone || undefined}
                    findByPhone={findByPhone}
                    isOptedOut={isOptedOut}
                    onCheck={handleCheck}
                    onBack={goBack}
                />
            );
        case 'whatsapp':
            return (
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
                    onRegenerate={handleRegenerate}
                    onSent={() =>
                        save({ hasWhatsApp: true, channel: 'WhatsApp', status: 'WhatsApp enviado' })
                    }
                    onNoWhatsApp={() => dispatch({ type: 'GO_TO_EMAIL' })}
                    onBack={goBack}
                />
            );
        case 'email':
            return (
                <EmailStep
                    name={name}
                    initialEmail={findByPhone(phone)?.email}
                    onSent={(email, proposalTemplateName) =>
                        save({
                            hasWhatsApp: false,
                            email,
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
            );
        case 'done':
            return (
                <DoneStep
                    record={findByPhone(phone)}
                    isSpreadsheetConnected={isSpreadsheetConnected}
                    nextLabel={nextLabel}
                    onNext={() => {
                        dispatch({ type: 'RESET' });
                        onFinish?.();
                    }}
                />
            );
    }
};

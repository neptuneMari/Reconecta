import { useMemo, useState, type FormEvent } from 'react';
import { RotateCcw, Save, Shuffle } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../../config';
import { useSettings } from '../../context/useSettings';
import type { MessageBlocks } from '../../types/settings';
import { countCombinations, generateFollowUpMessage, generateWhatsAppMessage } from '../../utils/messages';
import { Button } from '../ui/Button';
import { ErrorText, FieldGroup, Form, FormActions, Preview, Saved, Textarea } from './formStyles';
import { PlaceholderHelp } from './PlaceholderHelp';
import { useSavedFlag } from '../../hooks/useSavedFlag';
import { SectionTitle } from './MessageSettingsForm.styles';

type BlockKey = keyof MessageBlocks;

const BLOCKS: { key: BlockKey; label: string; hint: string; required?: boolean }[] = [
    { key: 'greetings', label: 'Saudações', hint: 'Ex.: Olá, {nome}, tudo bem?', required: true },
    { key: 'introductions', label: 'Apresentações', hint: 'Ex.: Aqui é {remetente}, da {empresa}.' },
    { key: 'offers', label: 'Oferta', hint: 'O motivo do contato.', required: true },
    {
        key: 'optOuts',
        label: 'Opção de sair (LGPD)',
        hint: 'Obrigatório: como deixar de receber mensagens.',
        required: true,
    },
    { key: 'callsToAction', label: 'Chamada para ação', hint: 'A pergunta final ao cliente.' },
    { key: 'closings', label: 'Despedidas', hint: 'Opcional. Ex.: Agradecemos a atenção.' },
];

const toText = (items: string[]) => items.join('\n');
const toList = (text: string) =>
    text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

const toDraft = (blocks: MessageBlocks) =>
    Object.fromEntries(BLOCKS.map(({ key }) => [key, toText(blocks[key])])) as Record<BlockKey, string>;

const toBlocks = (draft: Record<BlockKey, string>) =>
    Object.fromEntries(BLOCKS.map(({ key }) => [key, toList(draft[key])])) as unknown as MessageBlocks;

const SAMPLE_NAME = 'Maria Souza';

export const MessageSettingsForm = () => {
    const { settings, updateSettings } = useSettings();
    const [draft, setDraft] = useState(() => toDraft(settings.messages));
    const [followUpDraft, setFollowUpDraft] = useState(() => toText(settings.followUpMessages));
    const [errors, setErrors] = useState<Partial<Record<BlockKey, string>>>({});
    const { isSaved, markSaved } = useSavedFlag();

    const blocks = useMemo(() => toBlocks(draft), [draft]);
    const followUps = useMemo(() => toList(followUpDraft), [followUpDraft]);

    const [sample, setSample] = useState(() =>
        generateWhatsAppMessage(SAMPLE_NAME, blocks, settings.company),
    );
    const [followUpSample, setFollowUpSample] = useState(() =>
        generateFollowUpMessage(SAMPLE_NAME, followUps, settings.company),
    );

    const updateDraft = (next: Record<BlockKey, string>) => {
        setDraft(next);
        setSample(generateWhatsAppMessage(SAMPLE_NAME, toBlocks(next), settings.company));
    };

    const updateFollowUpDraft = (next: string) => {
        setFollowUpDraft(next);
        setFollowUpSample(generateFollowUpMessage(SAMPLE_NAME, toList(next), settings.company));
    };

    const restoreDefaults = () => {
        updateDraft(toDraft(DEFAULT_SETTINGS.messages));
        updateFollowUpDraft(toText(DEFAULT_SETTINGS.followUpMessages));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextErrors: typeof errors = {};

        BLOCKS.forEach(({ key, label, required }) => {
            if (required && blocks[key].length === 0)
                nextErrors[key] = `“${label}” precisa de pelo menos uma frase.`;
        });

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;

        updateSettings({ messages: blocks, followUpMessages: followUps });
        markSaved();
    };

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <p style={{ margin: 0 }}>
                A mensagem de WhatsApp é montada sorteando uma frase de cada bloco, na ordem abaixo (cada
                bloco em uma linha). Escreva <strong>uma variação por linha</strong>. Hoje são{' '}
                <strong>{countCombinations(blocks).toLocaleString('pt-BR')} combinações</strong> possíveis.
            </p>
            <PlaceholderHelp />

            {BLOCKS.map(({ key, label, hint }) => (
                <FieldGroup key={key}>
                    <label htmlFor={`block-${key}`}>
                        {label} <small>({blocks[key].length})</small>
                    </label>
                    <Textarea
                        id={`block-${key}`}
                        value={draft[key]}
                        $hasError={Boolean(errors[key])}
                        aria-describedby={`block-${key}-hint`}
                        onChange={({ target }) => updateDraft({ ...draft, [key]: target.value })}
                    />
                    {errors[key] ? (
                        <ErrorText id={`block-${key}-hint`} role="alert">
                            {errors[key]}
                        </ErrorText>
                    ) : (
                        <small id={`block-${key}-hint`}>{hint}</small>
                    )}
                </FieldGroup>
            ))}

            <FieldGroup>
                <strong>Exemplo de mensagem</strong>
                <Preview aria-live="polite">{sample}</Preview>
                <div>
                    <Button
                        $variant="ghost"
                        onClick={() =>
                            setSample(generateWhatsAppMessage(SAMPLE_NAME, blocks, settings.company, sample))
                        }
                    >
                        <Shuffle size={16} aria-hidden="true" />
                        Gerar outro exemplo
                    </Button>
                </div>
            </FieldGroup>

            <SectionTitle>Mensagens de retorno (follow-up)</SectionTitle>
            <p style={{ margin: 0 }}>
                Usadas quando você contata de novo quem <strong>já recebeu a proposta</strong> e não
                respondeu. Escreva <strong>uma mensagem completa por linha</strong>; uma delas é sorteada.
                Inclua sempre uma forma de o cliente deixar de receber mensagens. Sem nenhuma mensagem aqui, o
                retorno usa a mensagem de primeiro contato.
            </p>
            <FieldGroup>
                <label htmlFor="follow-up-messages">
                    Mensagens de retorno <small>({followUps.length})</small>
                </label>
                <Textarea
                    id="follow-up-messages"
                    value={followUpDraft}
                    style={{ minHeight: 160 }}
                    onChange={({ target }) => updateFollowUpDraft(target.value)}
                />
            </FieldGroup>
            {followUpSample && (
                <FieldGroup>
                    <strong>Exemplo de retorno</strong>
                    <Preview aria-live="polite">{followUpSample}</Preview>
                    <div>
                        <Button
                            $variant="ghost"
                            onClick={() =>
                                setFollowUpSample(
                                    generateFollowUpMessage(
                                        SAMPLE_NAME,
                                        followUps,
                                        settings.company,
                                        followUpSample,
                                    ),
                                )
                            }
                        >
                            <Shuffle size={16} aria-hidden="true" />
                            Gerar outro exemplo
                        </Button>
                    </div>
                </FieldGroup>
            )}

            <FormActions>
                {isSaved && <Saved role="status">Salvo!</Saved>}
                <Button $variant="ghost" onClick={restoreDefaults}>
                    <RotateCcw size={18} aria-hidden="true" />
                    Restaurar textos padrão
                </Button>
                <Button type="submit">
                    <Save size={18} aria-hidden="true" />
                    Salvar mensagens
                </Button>
            </FormActions>
        </Form>
    );
};

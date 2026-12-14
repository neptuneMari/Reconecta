import { useMemo, useState, type FormEvent } from 'react';
import { Plus, RotateCcw, Save, Shuffle, Trash2 } from 'lucide-react';
import { CONFIGURACOES_PADRAO } from '../../config';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { BlocosMensagem } from '../../types/configuracoes';
import {
    countCombinations,
    generateMensagemRetorno,
    generateMensagemWhatsApp,
    limparRetornos,
} from '../../utils/mensagens';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { ErrorText, FieldGroup, Form, FormActions, Preview, Saved, Textarea } from './formStyles';
import { AjudaMarcadores } from './AjudaMarcadores';
import { useSavedFlag } from '../../hooks/useSavedFlag';
import { SectionTitle } from './FormMensagens.styles';

type BlockKey = keyof BlocosMensagem;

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

const toDraft = (blocks: BlocosMensagem) =>
    Object.fromEntries(BLOCKS.map(({ key }) => [key, toText(blocks[key])])) as Record<BlockKey, string>;

const toBlocks = (draft: Record<BlockKey, string>): BlocosMensagem => ({
    greetings: toList(draft.greetings),
    introductions: toList(draft.introductions),
    offers: toList(draft.offers),
    callsToAction: toList(draft.callsToAction),
    optOuts: toList(draft.optOuts),
    closings: toList(draft.closings),
});

const SAMPLE_NAME = 'Maria Souza';

export const FormMensagens = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const [draft, setDraft] = useState(() => toDraft(configuracoes.messages));
    const [followUpDraft, setFollowUpDraft] = useState<string[]>(() => [...configuracoes.followUpMessages]);
    const [followUpEmail, setFollowUpEmail] = useState(configuracoes.followUpEmail);
    const [followUpEmailError, setFollowUpEmailError] = useState<string>();
    const [errors, setErrors] = useState<Partial<Record<BlockKey, string>>>({});
    const { isSaved, markSaved } = useSavedFlag();

    const blocks = useMemo(() => toBlocks(draft), [draft]);
    const followUps = useMemo(() => limparRetornos(followUpDraft), [followUpDraft]);

    const [sample, setSample] = useState(() =>
        generateMensagemWhatsApp(SAMPLE_NAME, blocks, configuracoes.company),
    );
    const [followUpSample, setFollowUpSample] = useState(() =>
        generateMensagemRetorno(SAMPLE_NAME, followUps, configuracoes.company),
    );

    const updateDraft = (next: Record<BlockKey, string>) => {
        setDraft(next);
        setSample(generateMensagemWhatsApp(SAMPLE_NAME, toBlocks(next), configuracoes.company));
    };

    const updateFollowUpDraft = (next: string[]) => {
        setFollowUpDraft(next);
        setFollowUpSample(generateMensagemRetorno(SAMPLE_NAME, limparRetornos(next), configuracoes.company));
    };

    const restoreDefaults = () => {
        updateDraft(toDraft(CONFIGURACOES_PADRAO.messages));
        updateFollowUpDraft([...CONFIGURACOES_PADRAO.followUpMessages]);
        setFollowUpEmail(CONFIGURACOES_PADRAO.followUpEmail);
        setFollowUpEmailError(undefined);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextErrors: typeof errors = {};

        BLOCKS.forEach(({ key, label, required }) => {
            if (required && blocks[key].length === 0)
                nextErrors[key] = `“${label}” precisa de pelo menos uma frase.`;
        });

        const emailError =
            followUpEmail.subject.trim() && followUpEmail.body.trim()
                ? undefined
                : 'O e-mail de retorno precisa de assunto e texto.';

        setErrors(nextErrors);
        setFollowUpEmailError(emailError);
        if (Object.keys(nextErrors).length || emailError) return;

        updateConfiguracoes({
            messages: blocks,
            followUpMessages: followUps,
            followUpEmail: { subject: followUpEmail.subject.trim(), body: followUpEmail.body.trim() },
        });
        markSaved();
    };

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <p style={{ margin: 0 }}>
                A mensagem de WhatsApp é montada sorteando uma frase de cada bloco, na ordem abaixo (cada
                bloco em uma linha). Escreva <strong>uma variação por linha</strong>. Hoje são{' '}
                <strong>{countCombinations(blocks).toLocaleString('pt-BR')} combinações</strong> possíveis.
            </p>
            <AjudaMarcadores />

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
                            setSample(
                                generateMensagemWhatsApp(SAMPLE_NAME, blocks, configuracoes.company, sample),
                            )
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
                respondeu. Escreva <strong>uma mensagem inteira em cada campo</strong> (pode ter parágrafos);
                uma delas é sorteada a cada envio. Inclua sempre uma forma de o cliente deixar de receber
                mensagens. Sem nenhuma mensagem aqui, o retorno usa a mensagem de primeiro contato.
            </p>
            {followUpDraft.map((mensagem, index) => (
                <FieldGroup key={index}>
                    <label htmlFor={`follow-up-${index}`}>Mensagem de retorno {index + 1}</label>
                    <Textarea
                        id={`follow-up-${index}`}
                        value={mensagem}
                        style={{ minHeight: 120 }}
                        onChange={({ target }) =>
                            updateFollowUpDraft(
                                followUpDraft.map((item, i) => (i === index ? target.value : item)),
                            )
                        }
                    />
                    <div>
                        <Button
                            $variant="ghost"
                            onClick={() => updateFollowUpDraft(followUpDraft.filter((_, i) => i !== index))}
                        >
                            <Trash2 size={16} aria-hidden="true" />
                            Remover mensagem {index + 1}
                        </Button>
                    </div>
                </FieldGroup>
            ))}
            <div>
                <Button $variant="ghost" onClick={() => updateFollowUpDraft([...followUpDraft, ''])}>
                    <Plus size={16} aria-hidden="true" />
                    Adicionar mensagem de retorno
                </Button>
            </div>
            {followUpSample && (
                <FieldGroup>
                    <strong>Exemplo de retorno</strong>
                    <Preview aria-live="polite">{followUpSample}</Preview>
                    <div>
                        <Button
                            $variant="ghost"
                            onClick={() =>
                                setFollowUpSample(
                                    generateMensagemRetorno(
                                        SAMPLE_NAME,
                                        followUps,
                                        configuracoes.company,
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

            <SectionTitle>E-mail de retorno</SectionTitle>
            <p style={{ margin: 0 }}>
                Usado quando o contato é por e-mail e o cliente <strong>já recebeu a proposta</strong>. É mais
                curto e não repete a proposta inteira. Na hora do envio dá para trocar pela proposta completa.
            </p>
            <TextField
                label="Assunto do e-mail de retorno"
                value={followUpEmail.subject}
                onChange={({ target }) => setFollowUpEmail({ ...followUpEmail, subject: target.value })}
            />
            <FieldGroup>
                <label htmlFor="follow-up-email-body">Texto do e-mail de retorno</label>
                <Textarea
                    id="follow-up-email-body"
                    value={followUpEmail.body}
                    $hasError={Boolean(followUpEmailError)}
                    style={{ minHeight: 200 }}
                    onChange={({ target }) => setFollowUpEmail({ ...followUpEmail, body: target.value })}
                />
                {followUpEmailError && <ErrorText role="alert">{followUpEmailError}</ErrorText>}
            </FieldGroup>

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

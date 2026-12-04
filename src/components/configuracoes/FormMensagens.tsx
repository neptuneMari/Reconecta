import { useMemo, useState, type FormEvent } from 'react';
import { RotateCcw, Save, Shuffle } from 'lucide-react';
import { CONFIGURACOES_PADRAO } from '../../config';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { BlocosMensagem } from '../../types/configuracoes';
import {
    countCombinations,
    generateMensagemRetorno,
    generateMensagemWhatsApp,
    retornosParaTexto,
    textoParaRetornos,
} from '../../utils/mensagens';
import { Button } from '../ui/Button';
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
    const [followUpDraft, setFollowUpDraft] = useState(() =>
        retornosParaTexto(configuracoes.followUpMessages),
    );
    const [errors, setErrors] = useState<Partial<Record<BlockKey, string>>>({});
    const { isSaved, markSaved } = useSavedFlag();

    const blocks = useMemo(() => toBlocks(draft), [draft]);
    const followUps = useMemo(() => textoParaRetornos(followUpDraft), [followUpDraft]);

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

    const updateFollowUpDraft = (next: string) => {
        setFollowUpDraft(next);
        setFollowUpSample(
            generateMensagemRetorno(SAMPLE_NAME, textoParaRetornos(next), configuracoes.company),
        );
    };

    const restoreDefaults = () => {
        updateDraft(toDraft(CONFIGURACOES_PADRAO.messages));
        updateFollowUpDraft(retornosParaTexto(CONFIGURACOES_PADRAO.followUpMessages));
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

        updateConfiguracoes({ messages: blocks, followUpMessages: followUps });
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
                respondeu. Separe uma mensagem da outra com <strong>uma linha em branco</strong>; uma delas é
                sorteada. Inclua sempre uma forma de o cliente deixar de receber mensagens. Sem nenhuma
                mensagem aqui, o retorno usa a mensagem de primeiro contato.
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

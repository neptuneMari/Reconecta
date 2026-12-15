import { useMemo, useState, type FormEvent } from 'react';
import { Check, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { ModeloProposta } from '../../types/configuracoes';
import { renderProposta } from '../../utils/links';
import { getPropostaPadrao } from '../../utils/configuracoes';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { ErrorText, FieldGroup, Form, FormActions, Preview, Saved, Textarea } from './formStyles';
import { AjudaMarcadores } from './AjudaMarcadores';
import { useSavedFlag } from '../../hooks/useSavedFlag';
import { Tabs, TemplateChip, Default } from './FormModelosProposta.styles';

const newTemplate = (): ModeloProposta => ({
    id: crypto.randomUUID(),
    name: 'Nova proposta',
    subject: 'Proposta especial para você | {empresa}',
    body: 'Olá, {nome}! Tudo bem?\nAqui é {remetente}, da {empresa}.\n\n\n\nSe preferir não receber nossas mensagens, basta responder avisando, e removemos o seu contato da nossa base.\n\nAtenciosamente,\n{remetente}\nAtendimento e Relacionamento | {razaoSocial}\n{linhaTelefone}',
});

export const FormModelosProposta = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const [selectedId, setSelectedId] = useState(configuracoes.activeProposalId);
    const [draft, setDraft] = useState<ModeloProposta>(
        () => configuracoes.proposals.find(({ id }) => id === selectedId) ?? configuracoes.proposals[0],
    );
    const [error, setError] = useState<string>();
    const { isSaved, markSaved } = useSavedFlag();

    const isNew = !configuracoes.proposals.some(({ id }) => id === draft.id);
    const defaultProposal = getPropostaPadrao(draft.id);
    const canRestore =
        defaultProposal !== undefined &&
        (draft.subject !== defaultProposal.subject || draft.body !== defaultProposal.body);
    const preview = useMemo(
        () => renderProposta(draft, configuracoes.company, 'Maria Souza'),
        [draft, configuracoes.company],
    );

    const select = (template: ModeloProposta) => {
        setSelectedId(template.id);
        setDraft(template);
        setError(undefined);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!draft.name.trim() || !draft.subject.trim() || !draft.body.trim()) {
            setError('Preencha nome, assunto e texto da proposta.');
            return;
        }

        const proposals = isNew
            ? [...configuracoes.proposals, draft]
            : configuracoes.proposals.map((template) => (template.id === draft.id ? draft : template));

        updateConfiguracoes({ proposals });
        setSelectedId(draft.id);
        markSaved();
    };

    const handleDelete = () => {
        const proposals = configuracoes.proposals.filter(({ id }) => id !== draft.id);
        const activeProposalId =
            configuracoes.activeProposalId === draft.id ? proposals[0].id : configuracoes.activeProposalId;
        updateConfiguracoes({ proposals, activeProposalId });
        select(proposals[0]);
    };

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <Tabs role="group" aria-label="Modelos de proposta">
                {configuracoes.proposals.map((template) => (
                    <TemplateChip
                        key={template.id}
                        $active={template.id === draft.id}
                        aria-pressed={template.id === draft.id}
                        onClick={() => select(template)}
                    >
                        {template.name}
                        {template.id === configuracoes.activeProposalId && <Default>padrão</Default>}
                    </TemplateChip>
                ))}
                {isNew && <TemplateChip $active>{draft.name || 'Nova proposta'}</TemplateChip>}
                <Button $variant="ghost" onClick={() => select(newTemplate())}>
                    <Plus size={16} aria-hidden="true" />
                    Novo modelo
                </Button>
            </Tabs>

            <TextField
                label="Nome do modelo"
                value={draft.name}
                onChange={({ target }) => setDraft({ ...draft, name: target.value })}
            />
            <TextField
                label="Assunto do e-mail"
                value={draft.subject}
                onChange={({ target }) => setDraft({ ...draft, subject: target.value })}
            />
            <FieldGroup>
                <label htmlFor="proposal-body">Texto do e-mail</label>
                <Textarea
                    id="proposal-body"
                    style={{ minHeight: 260 }}
                    value={draft.body}
                    onChange={({ target }) => setDraft({ ...draft, body: target.value })}
                />
            </FieldGroup>
            <AjudaMarcadores />
            {error && <ErrorText role="alert">{error}</ErrorText>}

            <FieldGroup>
                <strong>Pré-visualização</strong>
                <Preview style={{ background: 'light-dark(#F5F6F8, #1E2128)' }}>
                    <strong>{preview.subject}</strong>
                    {'\n\n'}
                    {preview.body}
                </Preview>
            </FieldGroup>

            <FormActions>
                {isSaved && <Saved role="status">Salvo!</Saved>}
                {canRestore && (
                    <Button
                        $variant="ghost"
                        onClick={() =>
                            setDraft({
                                ...draft,
                                subject: defaultProposal.subject,
                                body: defaultProposal.body,
                            })
                        }
                    >
                        <RotateCcw size={18} aria-hidden="true" />
                        Restaurar texto padrão
                    </Button>
                )}
                {!isNew && configuracoes.proposals.length > 1 && (
                    <Button $variant="ghost" onClick={handleDelete}>
                        <Trash2 size={18} aria-hidden="true" />
                        Excluir modelo
                    </Button>
                )}
                {!isNew && draft.id !== configuracoes.activeProposalId && (
                    <Button
                        $variant="secondary"
                        onClick={() => updateConfiguracoes({ activeProposalId: draft.id })}
                    >
                        <Check size={18} aria-hidden="true" />
                        Usar como padrão
                    </Button>
                )}
                <Button type="submit">
                    <Save size={18} aria-hidden="true" />
                    {isNew ? 'Criar modelo' : 'Salvar modelo'}
                </Button>
            </FormActions>
        </Form>
    );
};

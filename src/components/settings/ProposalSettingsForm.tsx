import { useMemo, useState, type FormEvent } from 'react';
import { Check, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useSettings } from '../../context/useSettings';
import type { ProposalTemplate } from '../../types/settings';
import { renderProposal } from '../../utils/links';
import { getDefaultProposal } from '../../utils/settings';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { ErrorText, FieldGroup, Form, FormActions, Preview, Saved, Textarea } from './formStyles';
import { PlaceholderHelp } from './PlaceholderHelp';
import { useSavedFlag } from '../../hooks/useSavedFlag';
import { Tabs, TemplateChip, Default } from './ProposalSettingsForm.styles';

const newTemplate = (): ProposalTemplate => ({
    id: crypto.randomUUID(),
    name: 'Nova proposta',
    subject: 'Proposta especial para você | {empresa}',
    body: 'Olá, {nome}! Tudo bem?\nMeu nome é {remetente} e falo em nome da {empresa}.\n\n\n\nCaso não tenha interesse no momento ou prefira não receber nossas comunicações, basta responder avisando para que possamos remover o seu contato da nossa base.\n\nAtenciosamente,\n{remetente}',
});

export const ProposalSettingsForm = () => {
    const { settings, updateSettings } = useSettings();
    const [selectedId, setSelectedId] = useState(settings.activeProposalId);
    const [draft, setDraft] = useState<ProposalTemplate>(
        () => settings.proposals.find(({ id }) => id === selectedId) ?? settings.proposals[0],
    );
    const [error, setError] = useState<string>();
    const { isSaved, markSaved } = useSavedFlag();

    const isNew = !settings.proposals.some(({ id }) => id === draft.id);
    const defaultProposal = getDefaultProposal(draft.id);
    const canRestore =
        defaultProposal !== undefined &&
        (draft.subject !== defaultProposal.subject || draft.body !== defaultProposal.body);
    const preview = useMemo(
        () => renderProposal(draft, settings.company, 'Maria Souza'),
        [draft, settings.company],
    );

    const select = (template: ProposalTemplate) => {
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
            ? [...settings.proposals, draft]
            : settings.proposals.map((template) => (template.id === draft.id ? draft : template));

        updateSettings({ proposals });
        setSelectedId(draft.id);
        markSaved();
    };

    const handleDelete = () => {
        const proposals = settings.proposals.filter(({ id }) => id !== draft.id);
        const activeProposalId =
            settings.activeProposalId === draft.id ? proposals[0].id : settings.activeProposalId;
        updateSettings({ proposals, activeProposalId });
        select(proposals[0]);
    };

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <Tabs role="group" aria-label="Modelos de proposta">
                {settings.proposals.map((template) => (
                    <TemplateChip
                        key={template.id}
                        $active={template.id === draft.id}
                        aria-pressed={template.id === draft.id}
                        onClick={() => select(template)}
                    >
                        {template.name}
                        {template.id === settings.activeProposalId && <Default>padrão</Default>}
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
            <PlaceholderHelp />
            {error && <ErrorText role="alert">{error}</ErrorText>}

            <FieldGroup>
                <strong>Pré-visualização</strong>
                <Preview style={{ background: '#F5F6F8' }}>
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
                {!isNew && settings.proposals.length > 1 && (
                    <Button $variant="ghost" onClick={handleDelete}>
                        <Trash2 size={18} aria-hidden="true" />
                        Excluir modelo
                    </Button>
                )}
                {!isNew && draft.id !== settings.activeProposalId && (
                    <Button
                        $variant="secondary"
                        onClick={() => updateSettings({ activeProposalId: draft.id })}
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

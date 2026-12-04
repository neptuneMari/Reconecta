import { useState } from 'react';
import { Check } from 'lucide-react';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { applyModeloRamo, MODELOS_RAMO } from '../../utils/modelosRamo';
import { renderTemplate, buildTemplateVars } from '../../utils/template';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { Form, FormActions, Saved } from './formStyles';
import { Options, Option, Sample } from './SeletorModeloRamo.styles';

export const SeletorModeloRamo = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const [selected, setSelected] = useState(MODELOS_RAMO[0].id);
    const [appliedId, setAppliedId] = useState<string>();
    const preset = MODELOS_RAMO.find(({ id }) => id === selected) ?? MODELOS_RAMO[0];
    const vars = buildTemplateVars(configuracoes.company, 'Maria');
    const sample = [
        renderTemplate(`Oi, {nome}, tudo bem? ${preset.introductions[0]}`, vars),
        renderTemplate(preset.offers[0], vars),
        renderTemplate(configuracoes.messages.optOuts[0] ?? '', vars),
        renderTemplate(preset.callsToAction[0], vars),
    ]
        .filter(Boolean)
        .join('\n');

    return (
        <Form
            onSubmit={(event) => {
                event.preventDefault();
                updateConfiguracoes(applyModeloRamo(configuracoes, preset.id));
                setAppliedId(preset.id);
            }}
        >
            <p>
                Escolha o tipo de negócio para preencher as mensagens do WhatsApp, os retornos e o e-mail. Dá
                para editar tudo depois.
            </p>

            <Options as="fieldset">
                <legend className="sr-only">Tipo de negócio</legend>
                {MODELOS_RAMO.map(({ id, label, description }) => (
                    <Option key={id} $active={id === selected}>
                        <input
                            type="radio"
                            name="business-preset"
                            value={id}
                            checked={id === selected}
                            onChange={() => {
                                setSelected(id);
                                setAppliedId(undefined);
                            }}
                        />
                        <strong>{label}</strong>
                        <small>{description}</small>
                    </Option>
                ))}
            </Options>

            <div>
                <strong>Exemplo</strong>
                <Sample>{sample}</Sample>
            </div>

            <Notice $tone="warning">
                <p>
                    Substitui as mensagens de primeiro contato, os retornos e o e-mail padrão. Saudações e
                    modelos criados por você ficam como estão.
                </p>
            </Notice>

            <FormActions>
                {appliedId === preset.id && (
                    <Saved role="status">
                        <Check size={16} aria-hidden="true" /> Textos de “{preset.label}” aplicados
                    </Saved>
                )}
                <Button type="submit">Usar estes textos</Button>
            </FormActions>
        </Form>
    );
};

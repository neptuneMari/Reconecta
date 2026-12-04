import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import { applyModeloRamo, MODELOS_RAMO } from './modelosRamo';
import { renderTemplate, buildTemplateVars } from './template';

describe('modelos por ramo', () => {
    it('cada ramo tem textos completos e só usa marcadores conhecidos', () => {
        const vars = buildTemplateVars({ ...CONFIGURACOES_PADRAO.company, senderName: 'Ana' }, 'Maria');

        MODELOS_RAMO.forEach((preset) => {
            const texts = [
                ...preset.introductions,
                ...preset.offers,
                ...preset.callsToAction,
                ...preset.followUps,
                preset.proposal.subject,
                preset.proposal.body,
            ];
            expect(preset.offers.length).toBeGreaterThan(0);
            texts.forEach((text) => expect(renderTemplate(text, vars)).not.toMatch(/\{\w+\}/));
        });
    });

    it('troca as mensagens e o modelo padrão, mantendo saudações e modelos da pessoa', () => {
        const custom = { id: 'meu', name: 'Meu modelo', subject: 'Oi', body: 'Texto' };
        const configuracoes = {
            ...CONFIGURACOES_PADRAO,
            proposals: [...CONFIGURACOES_PADRAO.proposals, custom],
        };

        const result = applyModeloRamo(configuracoes, 'academia');

        expect(result.messages.greetings).toEqual(CONFIGURACOES_PADRAO.messages.greetings);
        expect(result.messages.optOuts).toEqual(CONFIGURACOES_PADRAO.messages.optOuts);
        expect(result.messages.offers.join(' ')).toContain('treinou');
        expect(result.proposals.map(({ id }) => id)).toEqual(['ramo-academia', 'meu']);
        expect(result.activeProposalId).toBe('ramo-academia');
    });

    it('trocar de ramo de novo não acumula modelos repetidos', () => {
        const first = { ...CONFIGURACOES_PADRAO, ...applyModeloRamo(CONFIGURACOES_PADRAO, 'carros') };
        const second = applyModeloRamo(first, 'imobiliaria');
        expect(second.proposals.map(({ id }) => id)).toEqual(['ramo-imobiliaria']);
    });

    it('um ramo desconhecido volta para os textos neutros', () => {
        expect(applyModeloRamo(CONFIGURACOES_PADRAO, 'xyz').messages.offers).toEqual(
            CONFIGURACOES_PADRAO.messages.offers,
        );
    });
});

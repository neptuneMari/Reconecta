import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import { buildTemplateVars, getPeriodGreeting, renderTemplate } from './template';

const noSender = { ...CONFIGURACOES_PADRAO.company, senderName: '' };

describe('renderTemplate', () => {
    it('troca marcadores conhecidos e mantém os desconhecidos', () => {
        expect(renderTemplate('Olá, {nome}! {xyz}', { nome: 'Ana' })).toBe('Olá, Ana! {xyz}');
    });
});

describe('getPeriodGreeting', () => {
    it('muda conforme a hora', () => {
        expect(getPeriodGreeting(new Date(2026, 0, 1, 9))).toBe('Bom dia');
        expect(getPeriodGreeting(new Date(2026, 0, 1, 15))).toBe('Boa tarde');
        expect(getPeriodGreeting(new Date(2026, 0, 1, 20))).toBe('Boa noite');
    });
});

describe('buildTemplateVars', () => {
    it('assina como equipe quando não há remetente', () => {
        expect(buildTemplateVars(noSender, 'Ana').assinatura).toBe('Equipe Minha Empresa');
    });

    it('usa o nome de quem envia quando preenchido', () => {
        const vars = buildTemplateVars({ ...CONFIGURACOES_PADRAO.company, senderName: 'Bia' }, 'Ana');
        expect(vars.assinatura).toBe('Bia · Minha Empresa');
        expect(vars.remetente).toBe('Bia');
    });
});

describe('nome e telefone de contato', () => {
    const company = {
        ...CONFIGURACOES_PADRAO.company,
        senderName: 'Bia Montanari',
        contactPhone: '5511987654321',
    };

    it('apresenta quem envia e coloca o telefone na assinatura', () => {
        const vars = buildTemplateVars(company, 'Carla');
        expect(vars.apresentacao).toBe('Meu nome é Bia Montanari e faço parte da equipe da Minha Empresa.');
        expect(vars.telefone).toBe('(11) 98765-4321');
        expect(vars.assinatura).toBe('Bia Montanari · Minha Empresa\nTelefone e WhatsApp: (11) 98765-4321');
        expect(vars.contato).toBe(
            'Se preferir, fale comigo diretamente pelo telefone ou WhatsApp (11) 98765-4321: https://wa.me/5511987654321',
        );
    });

    it('sem telefone, a frase de contato fica vazia', () => {
        const vars = buildTemplateVars(noSender, 'Carla');
        expect(vars.contato).toBe('');
        expect(vars.telefone).toBe('');
        expect(vars.apresentacao).toBe('Escrevemos em nome da equipe da Minha Empresa.');
    });
});

describe('renderTemplate com marcadores vazios', () => {
    it('remove a linha que ficou vazia e junta linhas em branco', () => {
        const text = renderTemplate('Olá\n\n{contato}\n\nTchau\n{assinatura}\n{site}', {
            contato: '',
            assinatura: 'Equipe X',
            site: '',
        });
        expect(text).toBe('Olá\n\nTchau\nEquipe X');
    });

    it('mantém linhas em branco simples do texto', () => {
        expect(renderTemplate('A\n\nB', {})).toBe('A\n\nB');
    });
});

describe('{razaoSocial}', () => {
    it('usa a razão social e, se estiver vazia, o nome da empresa', () => {
        const company = { ...CONFIGURACOES_PADRAO.company, name: 'Minha Empresa' };
        expect(buildTemplateVars({ ...company, legalName: 'Minha Empresa Ltda.' }, 'Ana').razaoSocial).toBe(
            'Minha Empresa Ltda.',
        );
        expect(buildTemplateVars({ ...company, legalName: ' ' }, 'Ana').razaoSocial).toBe('Minha Empresa');
    });
});

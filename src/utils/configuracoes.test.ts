import { describe, expect, it } from 'vitest';
import { CONFIGURACOES_PADRAO } from '../config';
import type { Configuracoes } from '../types/configuracoes';
import { isEmpresaPadrao, migrateConfiguracoes } from './configuracoes';

const savedCompany = {
    name: 'Auto Prime',
    senderName: 'Bia',
    website: 'www.autoprime.com.br',
} as Configuracoes['company'];

describe('migrateConfiguracoes', () => {
    it('sem nada salvo, usa os padrões', () => {
        expect(migrateConfiguracoes(null)).toEqual(CONFIGURACOES_PADRAO);
    });

    it('os padrões não citam nenhuma empresa nem ramo específico', () => {
        const text = JSON.stringify(CONFIGURACOES_PADRAO);
        expect(CONFIGURACOES_PADRAO.company.name).toBe('Minha Empresa');
        expect(text).not.toMatch(/carro|assinatura|🚗/i);
    });

    it('mantém tudo o que a pessoa já salvou: empresa, textos e modelos', () => {
        const messages = {
            ...CONFIGURACOES_PADRAO.messages,
            offers: ['Minha oferta de carro por assinatura.'],
        };
        const proposals = [{ id: 'meu', name: 'Meu modelo', subject: 'Oi', body: 'Texto meu' }];
        const followUpMessages = ['Meu retorno'];

        const migrated = migrateConfiguracoes({
            company: savedCompany,
            messages,
            proposals,
            followUpMessages,
            activeProposalId: 'meu',
        });

        expect(migrated.company.name).toBe('Auto Prime');
        expect(migrated.messages.offers).toEqual(messages.offers);
        expect(migrated.proposals).toEqual(proposals);
        expect(migrated.followUpMessages).toEqual(followUpMessages);
        expect(migrated.activeProposalId).toBe('meu');
        // Configurações salvas antes do e-mail de retorno existir recebem o texto padrão.
        expect(migrated.followUpEmail).toEqual(CONFIGURACOES_PADRAO.followUpEmail);
    });

    it('preenche campos novos que ainda não estavam salvos', () => {
        const { company, notifications, messages } = migrateConfiguracoes({
            company: savedCompany,
            notifications: { dailyLimit: 25 } as Configuracoes['notifications'],
            messages: { greetings: ['Oi!'] } as Configuracoes['messages'],
        });

        expect(company.senderName).toBe('Bia');
        expect(company.contactPhone).toBe('');
        expect(company.legalName).toBe('');
        expect(notifications.dailyLimit).toBe(25);
        expect(notifications.followUpDays).toBe(CONFIGURACOES_PADRAO.notifications.followUpDays);
        expect(messages.greetings).toEqual(['Oi!']);
        expect(messages.offers).toEqual(CONFIGURACOES_PADRAO.messages.offers);
    });

    it('sem modelos de proposta salvos, usa o padrão', () => {
        expect(migrateConfiguracoes({ proposals: [] }).proposals).toEqual(CONFIGURACOES_PADRAO.proposals);
    });

    it('deixa o remetente vazio no primeiro acesso', () => {
        const migrated = migrateConfiguracoes({
            company: { ...CONFIGURACOES_PADRAO.company, senderName: ' ' },
        });
        expect(migrated.company.senderName).toBe('');
    });
});

describe('isEmpresaPadrao', () => {
    it('avisa enquanto o nome for o padrão ou estiver vazio', () => {
        expect(isEmpresaPadrao(CONFIGURACOES_PADRAO.company)).toBe(true);
        expect(isEmpresaPadrao({ name: '   ' })).toBe(true);
        expect(isEmpresaPadrao({ name: 'Auto Prime' })).toBe(false);
    });
});

import { CONFIGURACOES_PADRAO } from '../config';
import type { Configuracoes, DadosEmpresa, ModeloProposta } from '../types/configuracoes';

export const getPropostaPadrao = (id: string): ModeloProposta | undefined =>
    CONFIGURACOES_PADRAO.proposals.find((proposal) => proposal.id === id);

export const migrateConfiguracoes = (saved: Partial<Configuracoes> | null | undefined): Configuracoes => {
    if (!saved || typeof saved !== 'object') return CONFIGURACOES_PADRAO;

    return {
        ...CONFIGURACOES_PADRAO,
        ...saved,
        company: {
            ...CONFIGURACOES_PADRAO.company,
            ...saved.company,
            senderName: saved.company?.senderName?.trim() || CONFIGURACOES_PADRAO.company.senderName,
        },
        followUpMessages: saved.followUpMessages ?? CONFIGURACOES_PADRAO.followUpMessages,
        followUpEmail: { ...CONFIGURACOES_PADRAO.followUpEmail, ...saved.followUpEmail },
        messages: { ...CONFIGURACOES_PADRAO.messages, ...saved.messages },
        notifications: { ...CONFIGURACOES_PADRAO.notifications, ...saved.notifications },
        perfil: { ...CONFIGURACOES_PADRAO.perfil, ...saved.perfil },
        proposals: saved.proposals?.length ? saved.proposals : CONFIGURACOES_PADRAO.proposals,
    };
};

export const isEmpresaPadrao = ({ name }: Pick<DadosEmpresa, 'name'>): boolean =>
    !name.trim() || name.trim() === CONFIGURACOES_PADRAO.company.name;

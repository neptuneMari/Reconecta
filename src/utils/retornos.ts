import { CONTATO_DEPOIS, RESPOSTAS_COM_RETORNO, type TipoEvento, type Cliente } from '../types/cliente';
import type { ConfiguracoesAvisos } from '../types/configuracoes';

export const PROPOSAL_EVENTS: TipoEvento[] = ['whatsapp', 'email'];

const getLastProposalDate = ({ history }: Cliente): string | undefined =>
    history.findLast(({ type }) => PROPOSAL_EVENTS.includes(type))?.date;

const getLastResponseDate = ({ history }: Cliente): string | undefined =>
    history.findLast(({ type }) => type === 'resposta')?.date;

export const hasProposta = (cliente?: Cliente): boolean =>
    Boolean(cliente?.history.some(({ type }) => PROPOSAL_EVENTS.includes(type)));

/** O número já recebeu mensagem pelo WhatsApp, então não precisa conferir de novo se ele tem WhatsApp. */
export const isWhatsAppConfirmado = (cliente?: Cliente): boolean =>
    Boolean(cliente?.hasWhatsApp && cliente.history.some(({ type }) => type === 'whatsapp'));

export const countRetornos = ({ history }: Cliente): number => {
    const lastResponse = history.findLastIndex(({ type }) => type === 'resposta');
    const proposals = history.slice(lastResponse + 1).filter(({ type }) => PROPOSAL_EVENTS.includes(type));
    return lastResponse >= 0 ? proposals.length : Math.max(0, proposals.length - 1);
};

export type RegrasRetorno = Pick<ConfiguracoesAvisos, 'followUpDays' | 'maxFollowUps'>;

export const isLimiteRetornosAtingido = (cliente: Cliente, { maxFollowUps }: RegrasRetorno): boolean =>
    cliente.response === 'Aguardando resposta' && countRetornos(cliente) >= maxFollowUps;

export const getRetornos = (clientes: Cliente[], rules: RegrasRetorno, now: Date = new Date()): Cliente[] => {
    const limit = now.getTime() - rules.followUpDays * 24 * 60 * 60 * 1000;

    return clientes.filter((cliente) => {
        if (
            !cliente.response ||
            !RESPOSTAS_COM_RETORNO.includes(cliente.response) ||
            cliente.status === 'Não deseja contato' ||
            cliente.status === 'Lead não qualificado'
        )
            return false;
        if (isLimiteRetornosAtingido(cliente, rules)) return false;
        if (cliente.nextFollowUpAt) return Date.parse(cliente.nextFollowUpAt) <= now.getTime();
        // Quem pediu contato depois sem data marcada volta após o mesmo prazo, contado do pedido.
        const since =
            cliente.response === CONTATO_DEPOIS ? getLastResponseDate(cliente) : getLastProposalDate(cliente);
        return !!since && Date.parse(since) <= limit;
    });
};

export const getFilaRetornos = (
    clientes: Cliente[],
    rules: RegrasRetorno,
    skippedIds: ReadonlySet<string> = new Set(),
    now: Date = new Date(),
): Cliente[] =>
    getRetornos(clientes, rules, now)
        .filter(({ id }) => !skippedIds.has(id))
        .toSorted((a, b) =>
            (a.nextFollowUpAt ?? getLastProposalDate(a) ?? '').localeCompare(
                b.nextFollowUpAt ?? getLastProposalDate(b) ?? '',
            ),
        );

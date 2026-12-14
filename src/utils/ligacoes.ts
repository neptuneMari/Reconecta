import { MOTIVOS_FALHA } from '../config';
import {
    RESULTADOS_LIGACAO,
    type Cliente,
    type EventoCliente,
    type ResultadoLigacao,
} from '../types/cliente';

/** Quantas ligações sem sucesso antes de o cliente sair da lista "Para ligar". */
export const MAX_TENTATIVAS_LIGACAO = 3;

const SEM_WHATSAPP_E_SEM_EMAIL = MOTIVOS_FALHA[0];
const PREFIXO = 'Ligação: ';

export const descreverLigacao = (resultado: ResultadoLigacao): string => `${PREFIXO}${resultado}`;

export const getResultadoLigacao = ({ description }: EventoCliente): ResultadoLigacao | undefined => {
    const resultado = description.slice(PREFIXO.length);
    return RESULTADOS_LIGACAO.find((item) => item === resultado);
};

export const getLigacoes = ({ history }: Cliente): EventoCliente[] =>
    history.filter(({ type }) => type === 'ligacao');

/** Ligações sem ninguém atender desde a última vez que alguém atendeu. */
export const countTentativasSemSucesso = (cliente: Cliente): number => {
    const ligacoes = getLigacoes(cliente);
    const ultimaAtendida = ligacoes.findLastIndex((evento) => getResultadoLigacao(evento) === 'Atendeu');
    return ligacoes
        .slice(ultimaAtendida + 1)
        .filter((evento) => ['Não atendeu', 'Caixa postal'].includes(getResultadoLigacao(evento) ?? ''))
        .length;
};

/** O telefone é o único caminho que sobrou: e-mail voltou, ou não tem WhatsApp nem e-mail. */
export const soRestaLigar = (cliente: Cliente): boolean =>
    cliente.response === 'Não recebe e-mail' ||
    (cliente.status === 'Sem contato' && cliente.failureReason === SEM_WHATSAPP_E_SEM_EMAIL);

const mesmoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/**
 * Quem deve entrar na lista "Para ligar" hoje. Quem não atendeu volta no dia seguinte,
 * até {@link MAX_TENTATIVAS_LIGACAO} tentativas.
 */
export const precisaLigar = (cliente: Cliente, now: Date = new Date()): boolean => {
    if (
        !cliente.phone ||
        cliente.status === 'Não deseja contato' ||
        cliente.status === 'Lead não qualificado' ||
        !soRestaLigar(cliente)
    )
        return false;

    const ultima = getLigacoes(cliente).at(-1);
    if (!ultima) return true;

    const resultado = getResultadoLigacao(ultima);
    if (resultado === 'Atendeu' || resultado === 'Número errado') return false;
    if (countTentativasSemSucesso(cliente) >= MAX_TENTATIVAS_LIGACAO) return false;
    return !mesmoDia(new Date(ultima.date), now);
};

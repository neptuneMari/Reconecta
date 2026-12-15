import { isRespostaDoCliente, type Cliente, type EventoCliente, type TipoEvento } from '../types/cliente';
import { capitalize } from './format';

export type FiltroHistorico = 'tudo' | 'contatos' | 'respostas' | 'ligacoes' | 'cadastro';

const GRUPOS: Record<Exclude<FiltroHistorico, 'tudo'>, TipoEvento[]> = {
    contatos: ['whatsapp', 'email', 'sem-contato'],
    respostas: ['resposta'],
    ligacoes: ['ligacao'],
    cadastro: ['cadastro', 'importacao', 'edicao', 'bloqueio'],
};

export const FILTROS_HISTORICO: { id: FiltroHistorico; label: string }[] = [
    { id: 'tudo', label: 'Tudo' },
    { id: 'contatos', label: 'Mensagens' },
    { id: 'respostas', label: 'Respostas' },
    { id: 'ligacoes', label: 'Ligações' },
    { id: 'cadastro', label: 'Cadastro' },
];

export const combinaFiltro = ({ type }: EventoCliente, filtro: FiltroHistorico): boolean =>
    filtro === 'tudo' || GRUPOS[filtro].includes(type);

export const contarPorFiltro = (history: EventoCliente[]): Record<FiltroHistorico, number> => ({
    tudo: history.length,
    contatos: history.filter((evento) => combinaFiltro(evento, 'contatos')).length,
    respostas: history.filter((evento) => combinaFiltro(evento, 'respostas')).length,
    ligacoes: history.filter((evento) => combinaFiltro(evento, 'ligacoes')).length,
    cadastro: history.filter((evento) => combinaFiltro(evento, 'cadastro')).length,
});

export const agruparPorMes = (eventos: EventoCliente[]): { mes: string; eventos: EventoCliente[] }[] => {
    const grupos: { mes: string; eventos: EventoCliente[] }[] = [];
    eventos
        .toSorted((a, b) => b.date.localeCompare(a.date))
        .forEach((evento) => {
            const texto = new Date(evento.date).toLocaleDateString('pt-BR', {
                month: 'long',
                year: 'numeric',
            });
            const mes = capitalize(texto);
            const ultimo = grupos.at(-1);
            if (ultimo?.mes === mes) ultimo.eventos.push(evento);
            else grupos.push({ mes, eventos: [evento] });
        });
    return grupos;
};

const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;

export const formatarDuracao = (ms: number): string => {
    if (ms < HORA) return `${Math.max(1, Math.round(ms / 60000))} min`;
    if (ms < DIA) return `${Math.round(ms / HORA)} h`;
    const dias = Math.round(ms / DIA);
    return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
};

export interface ResumoRelacionamento {
    mensagens: number;
    respostas: number;
    ligacoes: number;
    tempoMedioResposta?: number;
}

export const resumirRelacionamento = ({ history }: Cliente): ResumoRelacionamento => {
    const ordenado = history.toSorted((a, b) => a.date.localeCompare(b.date));
    const esperas: number[] = [];
    let enviadaEm: number | undefined;
    ordenado.forEach((evento) => {
        if (evento.type === 'whatsapp' || evento.type === 'email') enviadaEm = Date.parse(evento.date);
        else if (isRespostaDoCliente(evento) && enviadaEm !== undefined) {
            esperas.push(Date.parse(evento.date) - enviadaEm);
            enviadaEm = undefined;
        }
    });
    return {
        mensagens: history.filter(({ type }) => type === 'whatsapp' || type === 'email').length,
        respostas: history.filter(isRespostaDoCliente).length,
        ligacoes: history.filter(({ type }) => type === 'ligacao').length,
        tempoMedioResposta: esperas.length
            ? esperas.reduce((soma, espera) => soma + espera, 0) / esperas.length
            : undefined,
    };
};

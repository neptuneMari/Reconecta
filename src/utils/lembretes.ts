import type { Cliente } from '../types/cliente';
import { agendamentoDoCliente, intervaloDoAgendamento, toChaveDia } from './agenda';

export const OPCOES_LEMBRETE = [0, 5, 15, 30, 60] as const;

export interface Lembrete {
    cliente: Cliente;
    horario: string;
    faltam: number;
    chave: string;
}

export const getLembretes = (clientes: Cliente[], minutos: number, now: Date = new Date()): Lembrete[] => {
    if (minutos <= 0) return [];
    const hoje = toChaveDia(now);
    const agora = now.getHours() * 60 + now.getMinutes();
    return clientes
        .flatMap((cliente): Lembrete[] => {
            const agendamento = agendamentoDoCliente(cliente);
            const range =
                agendamento?.date === hoje && agendamento.time && intervaloDoAgendamento(agendamento);
            if (!range || range.start < agora || range.start - agora > minutos) return [];
            return [
                {
                    cliente,
                    horario: agendamento.time!,
                    faltam: range.start - agora,
                    chave: `${cliente.id}:${hoje}:${agendamento.time}`,
                },
            ];
        })
        .sort((a, b) => a.faltam - b.faltam);
};

export const descreverLembrete = ({ cliente, horario, faltam }: Lembrete): string =>
    faltam === 0
        ? `Agora: retorno com ${cliente.name}`
        : `Às ${horario}, retorno com ${cliente.name} (em ${faltam} min)`;

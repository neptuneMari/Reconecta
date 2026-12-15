import type { Cliente } from '../types/cliente';
import { agendamentoDoCliente, diasEntre, fromChaveDia, toChaveDia, type ChaveDia } from './agenda';
import { precisaLigar } from './ligacoes';
import { getTarefas, horarioDaTarefa, type Tarefa } from './planner';
import type { RegrasRetorno } from './retornos';
import { capitalize } from './format';

export type MotivoPrioridade = 'atrasado' | 'hoje' | 'interessado' | 'semResposta' | 'ligar';

export interface Prioridade {
    cliente: Cliente;
    motivo: MotivoPrioridade;
    titulo: string;
    detalhe: string;
}

const ORDEM: MotivoPrioridade[] = ['atrasado', 'hoje', 'interessado', 'semResposta', 'ligar'];

const plural = (n: number, palavra: string) => `${n} ${palavra}${n === 1 ? '' : 's'}`;

const haQuanto = (dias: number) => (dias <= 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${plural(dias, 'dia')}`);

const horaMarcada = (cliente: Cliente) => agendamentoDoCliente(cliente)?.time;

const ultimaResposta = (cliente: Cliente) => cliente.history.findLast(({ type }) => type === 'resposta');

export const getPrioridades = (
    clientes: Cliente[],
    rules: RegrasRetorno,
    now: Date = new Date(),
): { itens: Prioridade[]; pendentes: number } => {
    const today = toChaveDia(now);
    const vistos = new Set<string>();
    const itens: (Prioridade & { peso: number })[] = [];
    const add = (item: Prioridade, peso: number) => {
        if (vistos.has(item.cliente.id)) return;
        vistos.add(item.cliente.id);
        itens.push({ ...item, peso });
    };

    const tarefas = getTarefas(clientes, rules, now);
    tarefas
        .filter(({ tipo, dia }) => tipo === 'agendado' && dia < today)
        .forEach(({ cliente, dia }) => {
            const dias = diasEntre(dia, today);
            add(
                {
                    cliente,
                    motivo: 'atrasado',
                    titulo: 'Retomar o contato',
                    detalhe: dias === 1 ? 'Era para ontem' : `Atrasado há ${plural(dias, 'dia')}`,
                },
                -dias,
            );
        });

    tarefas
        .filter(({ tipo, dia }) => tipo === 'agendado' && dia === today)
        .forEach((tarefa) => {
            const horario = horaMarcada(tarefa.cliente);
            add(
                {
                    cliente: tarefa.cliente,
                    motivo: 'hoje',
                    titulo: 'Retorno combinado',
                    detalhe: horario ? `Hoje, ${horario}` : 'Hoje, sem horário',
                },
                horarioDaTarefa(tarefa)?.start ?? 24 * 60,
            );
        });

    clientes
        .filter(
            (cliente) =>
                cliente.response === 'Interessado' &&
                cliente.status !== 'Não deseja contato' &&
                cliente.status !== 'Lead não qualificado',
        )
        .forEach((cliente) => {
            const resposta = ultimaResposta(cliente);
            const dias = resposta ? diasEntre(toChaveDia(new Date(resposta.date)), today) : 0;
            add(
                {
                    cliente,
                    motivo: 'interessado',
                    titulo: 'Mandar a proposta ou encaminhar',
                    detalhe: `Respondeu ${haQuanto(dias)}`,
                },
                -dias,
            );
        });

    tarefas
        .filter(({ tipo, dia }: Tarefa) => tipo === 'previsto' && dia <= today)
        .forEach(({ cliente }) => {
            const proposta = cliente.history.findLast(({ type }) => type === 'whatsapp' || type === 'email');
            const dias = proposta ? diasEntre(toChaveDia(new Date(proposta.date)), today) : 0;
            add(
                {
                    cliente,
                    motivo: 'semResposta',
                    titulo: 'Mandar um lembrete',
                    detalhe: `Última mensagem ${haQuanto(dias)}`,
                },
                -dias,
            );
        });

    clientes
        .filter((cliente) => precisaLigar(cliente, now))
        .forEach((cliente) =>
            add(
                {
                    cliente,
                    motivo: 'ligar',
                    titulo: 'Ligar para o cliente',
                    detalhe:
                        cliente.response === 'Não recebe e-mail'
                            ? 'O e-mail voltou'
                            : 'Sem WhatsApp nem e-mail',
                },
                0,
            ),
        );

    return {
        itens: itens
            .toSorted((a, b) => ORDEM.indexOf(a.motivo) - ORDEM.indexOf(b.motivo) || a.peso - b.peso)
            .map(({ peso: _peso, ...item }) => item),
        pendentes: clientes.filter(({ status }) => status === 'Pendente').length,
    };
};

export interface Compromisso {
    cliente: Cliente;
    dia: ChaveDia;
    quando: string;
    horario?: string;
}

const nomeDoDia = (dia: ChaveDia, today: ChaveDia) => {
    const distancia = diasEntre(today, dia);
    if (distancia === 0) return 'Hoje';
    if (distancia === 1) return 'Amanhã';
    const data = fromChaveDia(dia);
    const semana = data.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    const dataCurta = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    return `${capitalize(semana)}, ${dataCurta}`;
};

export const getProximosCompromissos = (
    clientes: Cliente[],
    rules: RegrasRetorno,
    limite = 5,
    now: Date = new Date(),
): { itens: Compromisso[]; total: number } => {
    const today = toChaveDia(now);
    const agora = now.getHours() * 60 + now.getMinutes();
    const futuros = getTarefas(clientes, rules, now).filter((tarefa) => {
        if (tarefa.tipo !== 'agendado' || tarefa.dia < today) return false;
        const fim = horarioDaTarefa(tarefa)?.end;
        return tarefa.dia > today || fim === undefined || fim > agora;
    });
    return {
        total: futuros.length,
        itens: futuros.slice(0, limite).map(({ cliente, dia }) => ({
            cliente,
            dia,
            quando: nomeDoDia(dia, today),
            horario: horaMarcada(cliente),
        })),
    };
};

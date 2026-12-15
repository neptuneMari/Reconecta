import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente } from '../types/cliente';
import { camposDoAgendamento } from './agenda';
import {
    canalParaContatar,
    comoContatar,
    diasDaSemana,
    distribuirBlocos,
    faixaDeHoras,
    filtrarFeitos,
    filtrarTarefas,
    FILTRO_VAZIO,
    getFeitos,
    getHistoricoAgendamentos,
    getPrevistos,
    getTarefas,
    historicoNoPeriodo,
    moverMes,
    resumirDia,
    situacaoDaTarefa,
    tarefasNoPeriodo,
    tomDaTarefa,
} from './planner';

const now = new Date(2026, 11, 14, 15);
const rules = { followUpDays: 3, maxFollowUps: 2 };
const event = (type: EventoCliente['type'], day: number, hour = 10): EventoCliente => ({
    id: `${type}-${day}-${hour}`,
    type,
    date: new Date(2026, 11, day, hour).toISOString(),
    description: type,
});

describe('getPrevistos', () => {
    it('coloca o retorno no dia em que o prazo vence', () => {
        const [tarefa] = getPrevistos([makeCliente({ history: [event('whatsapp', 13)] })], rules, now);
        expect(tarefa).toMatchObject({ tipo: 'previsto', dia: '2026-12-16' });
    });

    it('põe o prazo vencido em hoje', () => {
        const clientes = [
            makeCliente({ history: [event('whatsapp', 1)] }),
            makeCliente({
                history: [event('whatsapp', 1)],
                nextFollowUpAt: new Date(2026, 11, 20).toISOString(),
            }),
            makeCliente({ history: [event('whatsapp', 1)], response: 'Interessado' }),
        ];
        const previstos = getPrevistos(clientes, rules, now);
        expect(previstos).toHaveLength(1);
        expect(previstos[0].dia).toBe('2026-12-14');
    });
});

describe('getTarefas', () => {
    it('junta agendados e previstos; agendado que passou é atrasado', () => {
        const atrasado = makeCliente({
            response: 'Pediu para entrar em contato depois',
            nextFollowUpAt: new Date(2026, 11, 10).toISOString(),
        });
        const tarefas = getTarefas([atrasado, makeCliente({ history: [event('email', 13)] })], rules, now);

        expect(tarefas.map(({ tipo }) => tipo)).toEqual(['agendado', 'previsto']);
        expect(tomDaTarefa(tarefas[0], '2026-12-14')).toBe('atrasado');
        expect(tomDaTarefa(tarefas[1], '2026-12-14')).toBe('previsto');
    });
});

describe('getFeitos', () => {
    it('lista propostas, ligações e respostas por dia, em ordem', () => {
        const cliente = makeCliente({
            history: [
                event('cadastro', 12),
                event('resposta', 14, 16),
                event('whatsapp', 14, 9),
                event('edicao', 14),
            ],
        });
        const feitos = getFeitos([cliente]);
        expect(feitos.map(({ evento }) => evento.type)).toEqual(['whatsapp', 'resposta']);
        expect(feitos.every(({ dia }) => dia === '2026-12-14')).toBe(true);
    });
});

describe('navegação', () => {
    it('semana de segunda a domingo e troca de mês', () => {
        expect(diasDaSemana('2026-12-16')).toEqual([
            '2026-12-14',
            '2026-12-15',
            '2026-12-16',
            '2026-12-17',
            '2026-12-18',
            '2026-12-19',
            '2026-12-20',
        ]);
        expect(diasDaSemana('2026-12-20')[0]).toBe('2026-12-14');
        expect(moverMes('2026-12-31', 1)).toBe('2027-01-01');
    });
});

describe('getTarefas com horário', () => {
    it('no mesmo dia, horários em ordem e os sem horário por último', () => {
        const at = (name: string, time?: string) =>
            makeCliente({ name, ...camposDoAgendamento({ date: '2026-12-20', time }) });
        const tarefas = getTarefas([at('Sem'), at('Tarde', '15:00'), at('Manhã', '09:00')], rules, now);
        expect(tarefas.map(({ cliente }) => cliente.name)).toEqual(['Manhã', 'Tarde', 'Sem']);
    });
});

describe('filtros', () => {
    const ana = makeCliente({
        name: 'Ana Lúcia',
        ...camposDoAgendamento({ date: '2026-12-20', channel: 'ligacao', note: 'depois das férias' }),
    });
    const bia = makeCliente({ name: 'Bia', history: [event('whatsapp', 13)] });
    const tarefas = getTarefas([ana, bia], rules, now);

    it('busca por nome sem acento e pela observação', () => {
        const nomes = (busca: string) =>
            filtrarTarefas(tarefas, { ...FILTRO_VAZIO, busca }, '2026-12-14').map(
                ({ cliente }) => cliente.name,
            );
        expect(nomes('lucia')).toEqual(['Ana Lúcia']);
        expect(nomes('férias')).toEqual(['Ana Lúcia']);
        expect(nomes('')).toHaveLength(2);
    });

    it('esconde tipos desligados na legenda e filtra por canal', () => {
        expect(
            filtrarTarefas(tarefas, { ...FILTRO_VAZIO, ocultos: ['previsto'] }, '2026-12-14'),
        ).toHaveLength(1);
        expect(filtrarTarefas(tarefas, { ...FILTRO_VAZIO, canal: 'ligacao' }, '2026-12-14')).toHaveLength(1);
        const feitos = getFeitos([bia]);
        expect(filtrarFeitos(feitos, { ...FILTRO_VAZIO, canal: 'whatsapp' })).toHaveLength(1);
        expect(filtrarFeitos(feitos, { ...FILTRO_VAZIO, canal: 'email' })).toHaveLength(0);
        expect(filtrarFeitos(feitos, { ...FILTRO_VAZIO, ocultos: ['feito'] })).toHaveLength(0);
    });
});

describe('linha do tempo', () => {
    it('coloca lado a lado só os blocos que se sobrepõem', () => {
        const blocos = distribuirBlocos([
            { item: 'a', start: 600, end: 660 },
            { item: 'b', start: 630, end: 690 },
            { item: 'c', start: 700, end: 730 },
        ]);
        const por = Object.fromEntries(blocos.map(({ item, column, columns }) => [item, [column, columns]]));
        expect(por).toEqual({ a: [0, 2], b: [1, 2], c: [0, 1] });
    });

    it('mostra das 8h às 19h e amplia para caber o que está fora', () => {
        expect(faixaDeHoras([])).toEqual({ first: 8, last: 19 });
        expect(faixaDeHoras([{ start: 7 * 60 + 30, end: 20 * 60 + 15 }])).toEqual({ first: 7, last: 21 });
    });
});

describe('resumirDia', () => {
    it('resume o dia', () => {
        const at = (name: string, date: string, time?: string) =>
            makeCliente({ name, ...camposDoAgendamento({ date, time }) });
        const tarefas = getTarefas(
            [
                at('Com hora', '2026-12-14', '10:00'),
                at('Sem hora', '2026-12-14'),
                at('Atrasado', '2026-12-10'),
                at('Amanhã', '2026-12-15'),
                makeCliente({ name: 'Sem resposta', history: [event('whatsapp', 1)] }),
            ],
            rules,
            now,
        );
        const resumo = resumirDia(tarefas, '2026-12-14');
        const nomes = (lista: typeof tarefas) => lista.map(({ cliente }) => cliente.name);
        expect(nomes(resumo.comHorario)).toEqual(['Com hora']);
        expect(nomes(resumo.semHorario)).toEqual(['Sem hora']);
        expect(nomes(resumo.atrasados)).toEqual(['Atrasado']);
        expect(nomes(resumo.semResposta)).toEqual(['Sem resposta']);
    });
});

describe('canalParaContatar', () => {
    it('escolhe o canal do retorno', () => {
        expect(canalParaContatar(makeCliente({ followUpChannel: 'email' }))).toBe('email');
        expect(canalParaContatar(makeCliente({ followUpChannel: 'ligacao', phone: '5511911111111' }))).toBe(
            'ligacao',
        );
        expect(
            canalParaContatar(makeCliente({ followUpChannel: 'ligacao', phone: undefined })),
        ).toBeUndefined();
        expect(
            canalParaContatar(makeCliente({ phone: '5511911111111', response: 'Não recebe e-mail' })),
        ).toBe('ligacao');
        expect(canalParaContatar(makeCliente({ phone: '5511911111111' }))).toBeUndefined();
    });
});

describe('comoContatar', () => {
    it('ligação abre a janela de ligar; outro canal abre o fluxo já no canal', () => {
        const ligar = comoContatar(makeCliente({ followUpChannel: 'ligacao', phone: '5511911111111' }));
        expect(ligar.kind).toBe('ligar');

        const email = comoContatar(makeCliente({ followUpChannel: 'email' }));
        expect(email).toMatchObject({ kind: 'fluxo', cliente: { preferredChannel: 'E-mail' } });

        const zap = comoContatar(makeCliente({ followUpChannel: 'whatsapp' }));
        expect(zap).toMatchObject({ kind: 'fluxo', cliente: { preferredChannel: 'WhatsApp' } });
    });
});

describe('situação e período dos agendamentos', () => {
    const marcado = makeCliente({
        id: 'a',
        ...camposDoAgendamento({ date: '2026-12-14', time: '14:00', channel: 'whatsapp' }),
        followUpConfirmado: true,
    });

    it('situação mostra se o cliente confirmou', () => {
        expect(
            situacaoDaTarefa({ cliente: marcado, tipo: 'agendado', dia: '2026-12-14' }, '2026-12-14'),
        ).toBe('Confirmado');
        const semConfirmar = { ...marcado, followUpConfirmado: undefined };
        expect(
            situacaoDaTarefa({ cliente: semConfirmar, tipo: 'agendado', dia: '2026-12-15' }, '2026-12-14'),
        ).toBe('A confirmar');
        expect(
            situacaoDaTarefa({ cliente: marcado, tipo: 'agendado', dia: '2026-12-10' }, '2026-12-14'),
        ).toBe('Atrasado');
    });

    it('período da lista: atrasados sempre entram; histórico olha para trás', () => {
        const tarefas = ['2026-12-10', '2026-12-18', '2027-01-30'].map((dia) => ({
            cliente: marcado,
            tipo: 'agendado' as const,
            dia,
        }));
        expect(tarefasNoPeriodo(tarefas, 7, '2026-12-14').map(({ dia }) => dia)).toEqual([
            '2026-12-10',
            '2026-12-18',
        ]);
        const comHistorico = makeCliente({
            agendamentosAnteriores: [
                { id: '1', date: '2026-12-01', situacao: 'concluido', encerradoEm: '2026-12-01T10:00:00Z' },
                { id: '2', date: '2026-12-12', situacao: 'cancelado', encerradoEm: '2026-12-11T10:00:00Z' },
            ],
        });
        const historico = getHistoricoAgendamentos([comHistorico]);
        expect(historico.map(({ registro }) => registro.id)).toEqual(['2', '1']);
        expect(historicoNoPeriodo(historico, 7, '2026-12-14').map(({ registro }) => registro.id)).toEqual([
            '2',
        ]);
    });
});

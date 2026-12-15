import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { applyUpdate } from './clientes';
import {
    adiar,
    agendamentoDoCliente,
    aplicarPrazo,
    buildLinkGoogleAgenda,
    camposDoAgendamento,
    descreverAgendamento,
    descreverDistancia,
    descreverDuracao,
    descreverHorario,
    getAgendados,
    getAgendadosVencidos,
    getConflitos,
    getFeriado,
    horariosLivres,
    isFimDeSemana,
    OPCOES_PRAZO,
    registrarFimDoRetorno,
    SEM_AGENDAMENTO,
    semanasDoMes,
} from './agenda';

const now = new Date(2026, 11, 14, 15);
const prazo = (id: (typeof OPCOES_PRAZO)[number]['id'], date = now) =>
    aplicarPrazo(
        OPCOES_PRAZO.find((opcao) => opcao.id === id)!,
        date,
    );

describe('aplicarPrazo', () => {
    it('soma dias e meses a partir de hoje', () => {
        expect(prazo('semana')).toBe('2026-12-21');
        expect(prazo('mes')).toBe('2027-01-14');
        expect(prazo('ano')).toBe('2027-12-14');
    });

    it('no fim do mês fica no último dia do mês seguinte', () => {
        expect(prazo('mes', new Date(2027, 0, 31))).toBe('2027-02-28');
    });
});

describe('descreverDistancia', () => {
    it('fala em hoje, amanhã, dias e atraso', () => {
        expect(descreverDistancia('2026-12-14', now)).toBe('hoje');
        expect(descreverDistancia('2026-12-15', now)).toBe('amanhã');
        expect(descreverDistancia('2026-12-24', now)).toBe('em 10 dias');
        expect(descreverDistancia('2026-12-11', now)).toBe('atrasado há 3 dias');
    });
});

describe('semanasDoMes', () => {
    it('monta semanas completas de segunda a domingo', () => {
        const weeks = semanasDoMes(2026, 11);
        expect(weeks[0][0]).toBe('2026-11-30');
        expect(weeks.at(-1)?.at(-1)).toBe('2027-01-03');
        expect(weeks.every((week) => week.length === 7)).toBe(true);
    });
});

describe('agendados', () => {
    const at = (day: number, extra = {}) =>
        makeCliente({
            response: 'Pediu para entrar em contato depois',
            nextFollowUpAt: new Date(2026, 11, day).toISOString(),
            ...extra,
        });

    it('ignora quem pediu para sair, foi desqualificado ou recusou', () => {
        const clientes = [
            at(20),
            at(20, { status: 'Não deseja contato' }),
            at(20, { status: 'Lead não qualificado' }),
            at(20, { response: 'Não interessado' }),
            makeCliente({ response: 'Pediu para entrar em contato depois' }),
        ];
        expect(getAgendados(clientes)).toHaveLength(1);
    });

    it('vencidos são os de hoje e os atrasados', () => {
        const clientes = [at(14), at(10), at(20), at(20)];
        expect(getAgendadosVencidos(clientes, now)).toHaveLength(2);
    });
});

describe('buildLinkGoogleAgenda', () => {
    it('cria um lembrete de dia inteiro com o nome e o que o cliente disse', () => {
        const url = new URL(
            buildLinkGoogleAgenda('Ana Lima', { date: '2027-03-15', note: 'quer depois das férias' }),
        );
        expect(url.hostname).toBe('calendar.google.com');
        expect(url.searchParams.get('text')).toBe('Retornar contato: Ana Lima');
        expect(url.searchParams.get('dates')).toBe('20270315/20270316');
        expect(url.searchParams.get('details')).toContain('quer depois das férias');
    });

    it('com horário, o lembrete ocupa só o intervalo marcado e diz o canal', () => {
        const url = new URL(
            buildLinkGoogleAgenda('Ana Lima', {
                date: '2027-03-15',
                time: '09:30',
                minutes: 45,
                channel: 'ligacao',
            }),
        );
        expect(url.searchParams.get('dates')).toBe('20270315T093000/20270315T101500');
        expect(url.searchParams.get('details')).toContain('Falar por Ligação.');
    });
});

describe('agendamento com horário', () => {
    it('descreve horário, duração e o agendamento inteiro', () => {
        expect(descreverHorario({ time: '10:00' })).toBe('10:00–10:30');
        expect(descreverHorario({ time: '23:30', minutes: 60 })).toBe('23:30–00:30');
        expect(descreverDuracao(90)).toBe('1h30');
        expect(descreverDuracao(60)).toBe('1 h');
        expect(
            descreverAgendamento({
                date: '2027-01-14',
                time: '10:00',
                channel: 'whatsapp',
                note: 'depois das férias',
            }),
        ).toBe('14/01/2027 às 10:00 por WhatsApp · depois das férias');
    });

    it('guarda e lê de volta os campos do cliente', () => {
        const campos = camposDoAgendamento({
            date: '2027-01-14',
            time: '10:00',
            channel: 'email',
            note: '  ',
        });
        expect(campos).toMatchObject({ followUpTime: '10:00', followUpMinutes: 30, followUpNote: undefined });
        expect(agendamentoDoCliente(makeCliente(campos))).toEqual({
            date: '2027-01-14',
            note: undefined,
            time: '10:00',
            minutes: 30,
            channel: 'email',
        });
    });

    it('avisa só quando outro agendamento do mesmo dia se sobrepõe ao horário', () => {
        const ana = makeCliente({
            name: 'Ana',
            ...camposDoAgendamento({ date: '2027-01-14', time: '10:00' }),
        });
        const bia = makeCliente({
            name: 'Bia',
            ...camposDoAgendamento({ date: '2027-01-14', time: '11:00' }),
        });
        const clientes = [ana, bia];

        expect(getConflitos(clientes, { date: '2027-01-14', time: '10:15' }).map(({ name }) => name)).toEqual(
            ['Ana'],
        );
        expect(getConflitos(clientes, { date: '2027-01-14', time: '10:30' })).toEqual([]);
        expect(getConflitos(clientes, { date: '2027-01-14', time: '10:00' }, ana.id)).toEqual([]);
        expect(getConflitos(clientes, { date: '2027-01-14' })).toEqual([]);
    });

    it('agendamento vale para qualquer resposta, menos para quem recusou', () => {
        const campos = camposDoAgendamento({ date: '2027-01-14' });
        expect(getAgendados([makeCliente({ ...campos, response: 'Interessado' })])).toHaveLength(1);
        expect(getAgendados([makeCliente({ ...campos, response: 'Não interessado' })])).toHaveLength(0);
    });
});

describe('feriados', () => {
    it('inclui os fixos e os que dependem da Páscoa', () => {
        expect(getFeriado('2026-12-25')).toBe('Natal');
        expect(getFeriado('2026-11-20')).toBe('Dia da Consciência Negra');
        expect(getFeriado('2027-03-26')).toBe('Sexta-feira Santa');
        expect(getFeriado('2027-02-09')).toBe('Carnaval');
        expect(getFeriado('2027-05-27')).toBe('Corpus Christi');
        expect(getFeriado('2026-12-14')).toBeUndefined();
        expect(isFimDeSemana('2026-12-19')).toBe(true);
    });
});

describe('adiar', () => {
    it('conta a partir de hoje e mantém horário, canal e observação', () => {
        const atrasado = { date: '2026-12-01', time: '10:00', channel: 'ligacao' as const, note: 'férias' };
        expect(adiar(atrasado, 1, now)).toEqual({ ...atrasado, date: '2026-12-15' });
        expect(adiar(undefined, 7, now)).toEqual({ date: '2026-12-21' });
    });
});

describe('fim do retorno e horários livres', () => {
    const agora = new Date('2026-12-14T10:20:00');
    const evento = (type: 'whatsapp' | 'edicao') => ({
        id: type,
        date: agora.toISOString(),
        type,
        description: type,
    });
    const marcado = makeCliente({
        id: 'a',
        ...camposDoAgendamento({ date: '2026-12-14', time: '14:00', channel: 'whatsapp' }),
        followUpConfirmado: true,
    });

    it('contato feito conclui o retorno; desmarcar cancela', () => {
        const feito = registrarFimDoRetorno(marcado, { ...marcado, ...SEM_AGENDAMENTO }, evento('whatsapp'));
        expect(feito.agendamentosAnteriores).toMatchObject([
            { date: '2026-12-14', time: '14:00', situacao: 'concluido', confirmado: true },
        ]);
        const [cancelado] = applyUpdate([marcado], 'a', SEM_AGENDAMENTO, evento('edicao'));
        expect(cancelado.agendamentosAnteriores?.[0].situacao).toBe('cancelado');
        expect(cancelado.followUpConfirmado).toBeUndefined();
    });

    it('remarcar não vai para o histórico e pede nova confirmação', () => {
        const [remarcado] = applyUpdate(
            [marcado],
            'a',
            camposDoAgendamento({ date: '2026-12-16', time: '09:00' }),
            evento('edicao'),
        );
        expect(remarcado.agendamentosAnteriores).toBeUndefined();
        expect(remarcado.followUpConfirmado).toBeUndefined();
    });

    it('horários livres pulam os ocupados e os que já passaram', () => {
        const livres = horariosLivres([marcado], '2026-12-14', 30, undefined, agora);
        expect(livres[0]).toBe('10:30');
        expect(livres).not.toContain('14:00');
        expect(livres).toContain('14:30');
        expect(livres.at(-1)).toBe('17:30');
        expect(horariosLivres([marcado], '2026-12-14', 30, 'a', agora)).toContain('14:00');
    });
});

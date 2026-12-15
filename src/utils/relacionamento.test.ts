import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente } from '../types/cliente';
import { agruparPorMes, contarPorFiltro, formatarDuracao, resumirRelacionamento } from './relacionamento';

const event = (type: EventoCliente['type'], date: Date, description: string = type): EventoCliente => ({
    id: `${type}-${date.toISOString()}`,
    type,
    date: date.toISOString(),
    description,
});

describe('relacionamento', () => {
    it('mede o tempo médio entre a mensagem e a resposta', () => {
        const cliente = makeCliente({
            history: [
                event('cadastro', new Date(2026, 10, 1, 9)),
                event('whatsapp', new Date(2026, 10, 1, 10)),
                event('whatsapp', new Date(2026, 10, 2, 10)),
                event('resposta', new Date(2026, 10, 1, 14), 'Resposta registrada: Interessado'),
                event('email', new Date(2026, 11, 1, 10)),
                event(
                    'resposta',
                    new Date(2026, 11, 3, 10),
                    'Resposta registrada: Pediu para entrar em contato depois',
                ),
                event('resposta', new Date(2026, 11, 4, 10), 'Resposta registrada: Não recebe e-mail'),
            ],
        });
        const resumo = resumirRelacionamento(cliente);
        expect(resumo).toMatchObject({ mensagens: 3, respostas: 2, ligacoes: 0 });
        expect(formatarDuracao(resumo.tempoMedioResposta ?? 0)).toBe('1 dia');
        expect(contarPorFiltro(cliente.history)).toMatchObject({
            tudo: 7,
            contatos: 3,
            respostas: 3,
            cadastro: 1,
        });
    });

    it('agrupa por mês, do mais novo para o mais antigo', () => {
        const grupos = agruparPorMes([
            event('whatsapp', new Date(2026, 10, 3)),
            event('resposta', new Date(2026, 11, 5)),
            event('email', new Date(2026, 11, 1)),
        ]);
        expect(grupos.map(({ mes, eventos }) => [mes, eventos.length])).toEqual([
            ['Dezembro de 2026', 2],
            ['Novembro de 2026', 1],
        ]);
    });
});

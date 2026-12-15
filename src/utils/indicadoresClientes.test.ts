import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente } from '../types/cliente';
import {
    combinaRapido,
    contarRespostas,
    crescimento,
    formatarUltimoContato,
    noPeriodo,
    serieSemanal,
    ultimoContato,
} from './indicadoresClientes';

const now = new Date(2026, 11, 14, 18);
const diasAtras = (dias: number) => new Date(now.getTime() - dias * 24 * 60 * 60 * 1000).toISOString();
const evento = (type: EventoCliente['type'], date: string, description = ''): EventoCliente => ({
    id: crypto.randomUUID(),
    type,
    date,
    description,
});

describe('indicadores de clientes', () => {
    it('separa ativos de inativos (saiu ou foi desqualificado)', () => {
        const ativo = makeCliente();
        const saiu = makeCliente({ status: 'Não deseja contato' });
        const desqualificado = makeCliente({ status: 'Lead não qualificado' });

        expect([ativo, saiu, desqualificado].filter((c) => combinaRapido(c, 'ativos'))).toEqual([ativo]);
        expect([ativo, saiu, desqualificado].filter((c) => combinaRapido(c, 'inativos'))).toEqual([
            saiu,
            desqualificado,
        ]);
    });

    it('conta respostas do cliente e acha o último contato', () => {
        const cliente = makeCliente({
            history: [
                evento('cadastro', diasAtras(10)),
                evento('whatsapp', diasAtras(5)),
                evento('resposta', diasAtras(2), 'Interessado'),
                evento('resposta', diasAtras(1), 'Não recebe e-mail'),
                evento('edicao', diasAtras(0)),
            ],
        });

        expect(contarRespostas(cliente)).toBe(1);
        expect(ultimoContato(cliente)).toBe(diasAtras(1));
        expect(ultimoContato(makeCliente())).toBeUndefined();
    });

    it('formata o último contato como hoje, ontem ou data completa', () => {
        expect(formatarUltimoContato(new Date(2026, 11, 14, 16, 27).toISOString(), now)).toBe('Hoje, 16:27');
        expect(formatarUltimoContato(new Date(2026, 11, 13, 17, 30).toISOString(), now)).toBe('Ontem, 17:30');
        expect(formatarUltimoContato(new Date(2024, 11, 14, 9).toISOString(), now)).toBe('14/12/2024');
    });

    it('filtra pelo período do último contato', () => {
        const recente = makeCliente({ history: [evento('whatsapp', diasAtras(3))] });
        const antigo = makeCliente({ updatedAt: diasAtras(60), history: [] });

        expect(noPeriodo(recente, '7', now)).toBe(true);
        expect(noPeriodo(antigo, '30', now)).toBe(false);
        expect(noPeriodo(antigo, 'todos', now)).toBe(true);
    });

    it('calcula o crescimento em 30 dias e a série semanal acumulada', () => {
        const clientes = [
            makeCliente({ createdAt: diasAtras(90) }),
            makeCliente({ createdAt: diasAtras(60) }),
            makeCliente({ createdAt: diasAtras(10) }),
        ];

        expect(crescimento(clientes, now)).toBe(50);
        expect(crescimento([makeCliente({ createdAt: diasAtras(1) })], now)).toBeUndefined();
        expect(serieSemanal(clientes, now, 3)).toEqual([2, 3, 3]);
    });
});

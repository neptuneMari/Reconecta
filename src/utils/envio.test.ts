import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente } from '../types/cliente';
import { countEnviadosHoje, getAvisosEnvio, isBusinessHours } from './envio';

const event = (type: EventoCliente['type'], date: Date): EventoCliente => ({
    id: crypto.randomUUID(),
    type,
    date: date.toISOString(),
    description: type,
});

const tuesday = (hour: number) => new Date(2026, 11, 1, hour);
const rules = { dailyLimit: 2, businessHoursEnabled: true };

describe('countEnviadosHoje', () => {
    it('conta só os WhatsApp enviados hoje', () => {
        const clientes = [
            makeCliente({ history: [event('whatsapp', tuesday(9)), event('email', tuesday(10))] }),
            makeCliente({
                history: [event('whatsapp', tuesday(11)), event('whatsapp', new Date(2026, 10, 30, 9))],
            }),
        ];
        expect(countEnviadosHoje(clientes, tuesday(15))).toBe(2);
    });
});

describe('isBusinessHours', () => {
    it('segunda a sexta, das 8h às 20h', () => {
        expect(isBusinessHours(tuesday(8))).toBe(true);
        expect(isBusinessHours(tuesday(19))).toBe(true);
        expect(isBusinessHours(tuesday(20))).toBe(false);
        expect(isBusinessHours(tuesday(7))).toBe(false);
        expect(isBusinessHours(new Date(2026, 11, 5, 10))).toBe(false);
    });
});

describe('getAvisosEnvio', () => {
    it('avisa ao chegar no limite do dia e fora do horário', () => {
        expect(getAvisosEnvio(1, rules, tuesday(10))).toEqual([]);
        expect(getAvisosEnvio(2, rules, tuesday(10))[0]).toContain('2 mensagens hoje');
        expect(getAvisosEnvio(0, rules, tuesday(22))[0]).toContain('Fora do horário comercial');
    });

    it('respeita as opções desligadas (limite 0 = sem limite)', () => {
        expect(getAvisosEnvio(99, { dailyLimit: 0, businessHoursEnabled: false }, tuesday(22))).toEqual([]);
    });
});

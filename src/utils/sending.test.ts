import { describe, expect, it } from 'vitest';
import { makeRecord } from '../test/factories';
import type { ContactEvent } from '../types/contact';
import { countSentToday, getSendWarnings, isBusinessHours } from './sending';

const event = (type: ContactEvent['type'], date: Date): ContactEvent => ({
    id: crypto.randomUUID(),
    type,
    date: date.toISOString(),
    description: type,
});

const tuesday = (hour: number) => new Date(2026, 11, 1, hour);
const rules = { dailyLimit: 2, businessHoursEnabled: true };

describe('countSentToday', () => {
    it('conta só os WhatsApp enviados hoje', () => {
        const records = [
            makeRecord({ history: [event('whatsapp', tuesday(9)), event('email', tuesday(10))] }),
            makeRecord({
                history: [event('whatsapp', tuesday(11)), event('whatsapp', new Date(2026, 10, 30, 9))],
            }),
        ];
        expect(countSentToday(records, tuesday(15))).toBe(2);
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

describe('getSendWarnings', () => {
    it('avisa ao chegar no limite do dia e fora do horário', () => {
        expect(getSendWarnings(1, rules, tuesday(10))).toEqual([]);
        expect(getSendWarnings(2, rules, tuesday(10))[0]).toContain('2 mensagens hoje');
        expect(getSendWarnings(0, rules, tuesday(22))[0]).toContain('Fora do horário comercial');
    });

    it('respeita as opções desligadas (limite 0 = sem limite)', () => {
        expect(getSendWarnings(99, { dailyLimit: 0, businessHoursEnabled: false }, tuesday(22))).toEqual([]);
    });
});

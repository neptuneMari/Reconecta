import { describe, expect, it } from 'vitest';
import {
    capitalize,
    formatClock,
    formatRelativeTime,
    formatShortDateTime,
    getInitials,
    pluralize,
    twoDigits,
} from './format';

describe('getInitials', () => {
    it('usa a primeira letra do primeiro e do último nome', () => {
        expect(getInitials('Maria da Silva')).toBe('MS');
        expect(getInitials('ana')).toBe('A');
    });
});

describe('formatShortDateTime', () => {
    const now = new Date(2026, 11, 1, 18, 0);

    it('mostra "Hoje" e "Ontem"', () => {
        expect(formatShortDateTime(new Date(2026, 11, 1, 14, 32).toISOString(), now)).toBe('Hoje, 14:32');
        expect(formatShortDateTime(new Date(2026, 10, 30, 9, 5).toISOString(), now)).toBe('Ontem, 09:05');
    });

    it('mostra dia/mês para datas mais antigas', () => {
        expect(formatShortDateTime(new Date(2026, 10, 28, 16, 5).toISOString(), now)).toBe('28/11, 16:05');
    });
});

describe('formatRelativeTime', () => {
    const now = new Date(2026, 11, 1, 18, 0);
    const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60000).toISOString();

    it('mostra tempo relativo curto', () => {
        expect(formatRelativeTime(minutesAgo(0), now)).toBe('agora');
        expect(formatRelativeTime(minutesAgo(5), now)).toBe('há 5 min');
        expect(formatRelativeTime(minutesAgo(130), now)).toBe('há 2 h');
        expect(formatRelativeTime(minutesAgo(60 * 24 * 3), now)).toBe('há 3 dias');
    });
});

describe('pluralize', () => {
    it('usa singular para 1 e plural para o resto', () => {
        expect(pluralize(1, 'cliente')).toBe('1 cliente');
        expect(pluralize(0, 'cliente')).toBe('0 clientes');
        expect(pluralize(1200, 'cliente')).toBe('1.200 clientes');
        expect(pluralize(2, 'cliente pendente', 'clientes pendentes')).toBe('2 clientes pendentes');
    });
});

describe('pequenos formatos', () => {
    it('escreve horários e números com dois dígitos', () => {
        expect(twoDigits(7)).toBe('07');
        expect(formatClock(9 * 60 + 5)).toBe('09:05');
        expect(formatClock(24 * 60)).toBe('00:00');
    });

    it('põe a primeira letra em maiúscula', () => {
        expect(capitalize('dezembro de 2026')).toBe('Dezembro de 2026');
        expect(capitalize('')).toBe('');
    });
});

import { describe, expect, it } from 'vitest';
import {
    formatNormalizedPhone,
    formatPhoneMask,
    normalizeBrazilianPhone,
    normalizeStoredPhone,
} from './telefone';

describe('normalizeBrazilianPhone', () => {
    it.each([
        ['(11) 98765-4321', '5511987654321'],
        ['+55 11 98765-4321', '5511987654321'],
        ['011987654321', '5511987654321'],
        ['(11) 3456-7890', '551134567890'],
        ['(11) 8765-4321', '5511987654321'],
        ['(31) 6123-4567', '5531961234567'],
    ])('converte "%s" para "%s"', (input, expected) => {
        expect(normalizeBrazilianPhone(input)).toBe(expected);
    });

    it.each([
        ['987654321', 'sem DDD'],
        ['(05) 98765-4321', 'DDD que não existe'],
        ['(59) 98765-4321', 'DDD que não existe'],
        ['', 'vazio'],
        ['(11) 12345-6789', 'celular que não começa com 9'],
        ['(11) 1234-5678', 'número que começa com 1'],
        ['(11) 0234-5678', 'número que começa com 0'],
    ])('rejeita "%s" (%s)', (input) => {
        expect(normalizeBrazilianPhone(input)).toBeNull();
    });
});

describe('normalizeStoredPhone', () => {
    it('corrige o que dá para corrigir', () => {
        expect(normalizeStoredPhone('551187654321')).toBe('5511987654321');
    });

    it('não descarta clientes salvos com números que as regras antigas aceitavam', () => {
        expect(normalizeStoredPhone('5511123456789')).toBe('5511123456789');
    });

    it('continua rejeitando o que nunca foi válido', () => {
        expect(normalizeStoredPhone('123')).toBeNull();
    });
});

describe('formatPhoneMask', () => {
    it('formata celular e fixo enquanto digita', () => {
        expect(formatPhoneMask('11987654321')).toBe('(11) 98765-4321');
        expect(formatPhoneMask('1187654321')).toBe('(11) 8765-4321');
        expect(formatPhoneMask('119')).toBe('(11) 9');
    });

    it('ignora dígitos além do limite', () => {
        expect(formatPhoneMask('1198765432199')).toBe('(11) 98765-4321');
    });
});

describe('formatNormalizedPhone', () => {
    it('mostra o número salvo de forma legível', () => {
        expect(formatNormalizedPhone('5511987654321')).toBe('+55 (11) 98765-4321');
    });
});

import { describe, expect, it } from 'vitest';
import { makeRecord } from '../test/factories';
import { filterRecords, normalizeText } from './search';

const records = [
    makeRecord({ name: 'João Souza', phone: '5521912345678', email: 'joao@email.com' }),
    makeRecord({ name: 'Maria Silva', phone: '5511987654321' }),
];

describe('normalizeText', () => {
    it('remove acentos e deixa minúsculo', () => {
        expect(normalizeText(' JOÃO ')).toBe('joao');
    });
});

describe('filterRecords', () => {
    it('encontra por nome sem acento', () => {
        expect(filterRecords(records, 'joao')).toHaveLength(1);
    });

    it('encontra por parte do telefone, com ou sem máscara', () => {
        expect(filterRecords(records, '98765')[0].name).toBe('Maria Silva');
        expect(filterRecords(records, '(21) 91234')[0].name).toBe('João Souza');
    });

    it('encontra por e-mail', () => {
        expect(filterRecords(records, 'joao@')).toHaveLength(1);
    });

    it('devolve tudo quando a busca está vazia', () => {
        expect(filterRecords(records, '   ')).toHaveLength(2);
    });
});

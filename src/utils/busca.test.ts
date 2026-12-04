import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { filterClientes, normalizeText } from './busca';

const clientes = [
    makeCliente({ name: 'João Souza', phone: '5521912345678', email: 'joao@email.com' }),
    makeCliente({ name: 'Maria Silva', phone: '5511987654321' }),
];

describe('normalizeText', () => {
    it('remove acentos e deixa minúsculo', () => {
        expect(normalizeText(' JOÃO ')).toBe('joao');
    });
});

describe('filterClientes', () => {
    it('encontra por nome sem acento', () => {
        expect(filterClientes(clientes, 'joao')).toHaveLength(1);
    });

    it('encontra por parte do telefone, com ou sem máscara', () => {
        expect(filterClientes(clientes, '98765')[0].name).toBe('Maria Silva');
        expect(filterClientes(clientes, '(21) 91234')[0].name).toBe('João Souza');
    });

    it('encontra por e-mail', () => {
        expect(filterClientes(clientes, 'joao@')).toHaveLength(1);
    });

    it('devolve tudo quando a busca está vazia', () => {
        expect(filterClientes(clientes, '   ')).toHaveLength(2);
    });
});

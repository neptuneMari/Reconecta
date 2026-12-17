// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { lerCopia, montarCopia } from './copiaSeguranca';
import { storageKey } from './storageNames';

describe('cópia de segurança completa', () => {
    beforeEach(() => localStorage.clear());

    it('leva clientes e preferências, mas nunca a senha', () => {
        localStorage.setItem(storageKey('configuracoes'), '{"a":1}');
        localStorage.setItem(storageKey('senha-acesso'), '{"resumo":"x"}');
        localStorage.setItem('outro-site', 'nada');
        const copia = montarCopia([makeCliente({ name: 'Ana Souza' })]);
        expect(copia.preferencias).toEqual({ configuracoes: '{"a":1}' });

        const lida = lerCopia(JSON.stringify(copia));
        expect(lida.clientes.map(({ name }) => name)).toEqual(['Ana Souza']);
        expect(lida.preferencias).toEqual({ configuracoes: '{"a":1}' });
    });

    it('recusa cópias incompletas ou incompatíveis', () => {
        expect(() => lerCopia('{"app":"reconecta"}')).toThrow('lista de clientes');
        expect(() => lerCopia('{"app":"reconecta","versao":2,"clientes":[]}')).toThrow('Versão');
        expect(() => lerCopia('{"app":"reconecta","clientes":[null]}')).toThrow('inválidos');
    });

    it('recusa IDs repetidos mesmo com contatos diferentes', () => {
        const first = makeCliente({ phone: '5511911111111' });
        const second = makeCliente({ id: first.id, phone: '5511922222222' });
        expect(() => lerCopia(JSON.stringify(montarCopia([first, second])))).toThrow('duplicados');
    });

    it('recusa arquivos que não são cópias do Reconecta', () => {
        expect(() => lerCopia('não é json')).toThrow('não é uma cópia');
        expect(() => lerCopia('{"app":"outro"}')).toThrow('não é uma cópia');
        const comSenha = lerCopia(
            JSON.stringify({ app: 'reconecta', clientes: [], preferencias: { 'senha-acesso': 'x' } }),
        );
        expect(comSenha.preferencias).toEqual({});
    });
});

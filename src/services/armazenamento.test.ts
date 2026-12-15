// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gravarItem, lerItem } from './armazenamento';

describe('armazenamento do navegador', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
        sessionStorage.clear();
    });

    it('grava, lê e apaga em cada área', () => {
        expect(gravarItem('a', '1')).toBe(true);
        expect(gravarItem('a', '2', 'sessao')).toBe(true);
        expect(lerItem('a')).toBe('1');
        expect(lerItem('a', 'sessao')).toBe('2');
        gravarItem('a', null);
        expect(lerItem('a')).toBeNull();
    });

    it('avisa quando o navegador recusa, sem quebrar', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('cheio');
        });
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('bloqueado');
        });
        expect(gravarItem('a', '1')).toBe(false);
        expect(lerItem('a')).toBeNull();
    });
});

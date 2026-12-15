// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
    conferirSenha,
    definirSenha,
    estaDesbloqueado,
    removerSenha,
    resumirSenha,
    temSenha,
} from './senhaAcesso';

describe('senha de acesso', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    it('guarda só o resumo e confere a senha', async () => {
        expect(estaDesbloqueado()).toBe(true);
        await definirSenha('teste-123');
        expect(temSenha()).toBe(true);
        expect(JSON.stringify(localStorage)).not.toContain('teste-123');

        sessionStorage.clear();
        expect(estaDesbloqueado()).toBe(false);
        expect(await conferirSenha('errada')).toBe(false);
        expect(estaDesbloqueado()).toBe(false);
        expect(await conferirSenha('teste-123')).toBe(true);
        expect(estaDesbloqueado()).toBe(true);

        removerSenha();
        expect(temSenha()).toBe(false);
    });

    it('o mesmo sal e senha dão o mesmo resumo; sal diferente muda tudo', async () => {
        const sal = new Uint8Array(16).fill(7);
        expect(await resumirSenha('abc', sal, 1000)).toBe(await resumirSenha('abc', sal, 1000));
        expect(await resumirSenha('abc', new Uint8Array(16).fill(8), 1000)).not.toBe(
            await resumirSenha('abc', sal, 1000),
        );
    });
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { aplicarTemaInicial, definirTema, resolverCor, temaAtual } from './aparencia';
import { declararPaleta, theme } from './theme';

afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.tema;
});

describe('tema', () => {
    it('guarda a escolha e volta com ela na próxima visita', () => {
        definirTema('escuro');
        expect(temaAtual()).toBe('escuro');

        delete document.documentElement.dataset.tema;
        aplicarTemaInicial();
        expect(temaAtual()).toBe('escuro');
    });

    it('escolhe o lado certo de light-dark para os gráficos', () => {
        definirTema('claro');
        expect(resolverCor('light-dark(#FFF4D6, #382C12)')).toBe('#FFF4D6');
        definirTema('escuro');
        expect(resolverCor('light-dark(#FFF4D6, #382C12)')).toBe('#382C12');
        expect(resolverCor('#123456')).toBe('#123456');
    });

    it('as cores do tema apontam para variáveis declaradas nas duas paletas', () => {
        expect(theme.colors.primary).toBe('var(--rc-primary)');
        expect(declararPaleta('claro')).toContain('--rc-primary: #D7141A;');
        expect(declararPaleta('escuro')).toContain('--rc-surface-muted:');
    });
});

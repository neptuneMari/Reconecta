import { describe, expect, it } from 'vitest';
import { hashDaView, MENU, MENU_RODAPE, VIEWS, viewDoHash } from './navegacao';

describe('navegação', () => {
    it('lê a página do endereço e cai no Início com algo desconhecido', () => {
        expect(viewDoHash('#/agenda')).toBe('agenda');
        expect(viewDoHash('#agenda')).toBe('agenda');
        expect(viewDoHash('')).toBe('inicio');
        expect(viewDoHash('#/')).toBe('inicio');
        expect(viewDoHash('#/nada')).toBe('inicio');
    });

    it('monta o endereço de cada página e volta para ela', () => {
        expect(hashDaView('inicio')).toBe('#/');
        VIEWS.forEach((view) => expect(viewDoHash(hashDaView(view))).toBe(view));
    });

    it('o menu mostra cada página uma vez', () => {
        const noMenu = [...MENU.flatMap(({ items }) => items), ...MENU_RODAPE];
        expect([...noMenu].sort()).toEqual([...VIEWS].sort());
    });
});

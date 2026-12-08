import { describe, expect, it } from 'vitest';
import { sugerirEmail } from './emailSugestao';

describe('sugerirEmail', () => {
    it.each([
        ['ana@gmal.com', 'ana@gmail.com'],
        ['ana@gmail.con', 'ana@gmail.com'],
        ['ana@gmial.com', 'ana@gmail.com'],
        ['ana@hotmial.com', 'ana@hotmail.com'],
        ['ana@hotmail.com.bt', 'ana@hotmail.com.br'],
        ['ana@outlok.com', 'ana@outlook.com'],
        ['ana@yahoo.com.bt', 'ana@yahoo.com.br'],
        ['Ana@GMAIL.CM', 'ana@gmail.com'],
        ['ana@empresa.com.bt', 'ana@empresa.com.br'],
        ['ana@empresa.con', 'ana@empresa.com'],
        ['ana@empresa.combr', 'ana@empresa.com.br'],
    ])('%s vira %s', (email, esperado) => {
        expect(sugerirEmail(email)).toBe(esperado);
    });

    it.each([
        'ana@gmail.com',
        'ana@hotmail.com.br',
        'ana@yahoo.com',
        'ana@mail.com',
        'ana@minhaempresa.com.br',
        'ana@empresa.co',
        'ana@',
        'sem-arroba',
        '',
    ])('não sugere nada para %s', (email) => {
        expect(sugerirEmail(email)).toBeUndefined();
    });
});

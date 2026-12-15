import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { adicionarTag, removerTag, temTag, todasAsTags } from './tags';

describe('tags', () => {
    it('adiciona sem repetir e sem espaços sobrando', () => {
        expect(adicionarTag(['VIP'], '  Indicação  da  Ana ')).toEqual(['VIP', 'Indicação da Ana']);
        expect(adicionarTag(['VIP'], 'vip')).toEqual(['VIP']);
        expect(adicionarTag(['VIP'], '   ')).toEqual(['VIP']);
    });

    it('remove ignorando maiúsculas', () => {
        expect(removerTag(['VIP', 'Indicação'], 'vip')).toEqual(['Indicação']);
    });

    it('lista as tags das mais usadas para as menos', () => {
        const clientes = [
            makeCliente({ tags: ['VIP', 'Indicação'] }),
            makeCliente({ tags: ['vip'] }),
            makeCliente({}),
        ];
        expect(todasAsTags(clientes)).toEqual([
            { tag: 'VIP', total: 2 },
            { tag: 'Indicação', total: 1 },
        ]);
        expect(temTag(clientes[1], 'VIP')).toBe(true);
    });
});

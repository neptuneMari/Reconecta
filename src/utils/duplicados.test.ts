import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { encontrarDuplicados, juntarClientes } from './duplicados';

describe('encontrarDuplicados', () => {
    it('agrupa por e-mail e por nome completo, sem acento nem maiúsculas', () => {
        const ana = makeCliente({ name: 'Ana Souza', phone: '5511911111111', email: 'ANA@x.com' });
        const anaEmail = makeCliente({ name: 'Ana S.', phone: undefined, email: 'ana@x.com' });
        const anaNome = makeCliente({ name: 'ana  sóuza', phone: '5511922222222', email: undefined });
        const bia = makeCliente({ name: 'Bia', phone: '5511933333333' });
        const bia2 = makeCliente({ name: 'Bia', phone: '5511944444444' });

        const grupos = encontrarDuplicados([ana, anaEmail, anaNome, bia, bia2]);

        expect(grupos).toHaveLength(1);
        expect(grupos[0].clientes.map(({ id }) => id).toSorted()).toEqual(
            [ana.id, anaEmail.id, anaNome.id].toSorted(),
        );
        expect(grupos[0].motivos.toSorted()).toEqual(['e-mail', 'nome']);
    });
});

describe('juntarClientes', () => {
    it('completa o principal com os outros e guarda o telefone que sobraria', () => {
        const principal = makeCliente({
            name: 'Ana Souza',
            phone: '5511911111111',
            email: undefined,
            tags: ['VIP'],
            notes: 'Prefere à tarde',
            history: [
                { id: 'a', type: 'whatsapp', date: '2026-12-02T10:00:00.000Z', description: 'whatsapp' },
            ],
        });
        const outro = makeCliente({
            name: 'Ana S.',
            phone: '5511922222222',
            email: 'ana@x.com',
            tags: ['vip', 'Indicação'],
            createdAt: '2026-11-01T10:00:00.000Z',
            nextFollowUpAt: '2026-12-20T03:00:00.000Z',
            history: [
                { id: 'b', type: 'cadastro', date: '2026-11-01T10:00:00.000Z', description: 'cadastro' },
            ],
        });

        const junto = juntarClientes(principal, [outro], new Date('2026-12-14T15:00:00.000Z'));

        expect(junto).toMatchObject({
            id: principal.id,
            phone: '5511911111111',
            email: 'ana@x.com',
            createdAt: '2026-11-01T10:00:00.000Z',
            nextFollowUpAt: '2026-12-20T03:00:00.000Z',
            tags: ['VIP', 'Indicação'],
        });
        expect(junto.notes).toContain('Prefere à tarde');
        expect(junto.notes).toContain('Outro telefone:');
        expect(junto.history.map(({ id }) => id).slice(0, 2)).toEqual(['b', 'a']);
        expect(junto.history.at(-1)?.description).toBe('Cadastro juntado com Ana S.');
    });
});

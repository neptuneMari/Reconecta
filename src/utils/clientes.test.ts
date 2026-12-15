import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import type { EventoCliente, TentativaContato } from '../types/cliente';
import {
    applyImportacao,
    applyTentativa,
    getFilaPendentes,
    normalizeClientes,
    statusAoDesbloquear,
} from './clientes';

const attempt = (overrides: Partial<TentativaContato> = {}): TentativaContato => ({
    name: 'Ana Lima',
    phone: '5511987654321',
    hasWhatsApp: true,
    channel: 'WhatsApp',
    status: 'WhatsApp enviado',
    message: 'Olá',
    ...overrides,
});

describe('applyTentativa', () => {
    it('cria o cliente com histórico e aguardando resposta', () => {
        const [cliente] = applyTentativa([], attempt(), '2026-12-01T12:00:00.000Z');

        expect(cliente.response).toBe('Aguardando resposta');
        expect(cliente.history.map(({ type }) => type)).toEqual(['cadastro', 'whatsapp']);
    });

    it('não duplica: atualiza o cliente que já tem o telefone', () => {
        const first = applyTentativa(
            [],
            attempt({ status: 'Sem contato', channel: 'Nenhum', hasWhatsApp: false }),
        );
        const second = applyTentativa(
            first,
            attempt({ status: 'E-mail enviado', channel: 'E-mail', email: 'a@b.com' }),
        );

        expect(second).toHaveLength(1);
        expect(second[0]).toMatchObject({
            status: 'E-mail enviado',
            email: 'a@b.com',
            response: 'Aguardando resposta',
        });
        expect(second[0].history.map(({ type }) => type)).toEqual(['cadastro', 'sem-contato', 'email']);
    });

    it('e-mail que voltou: a nova proposta volta a aguardar resposta', () => {
        const existing = [makeCliente({ phone: '5511987654321', response: 'Não recebe e-mail' })];
        const [cliente] = applyTentativa(existing, attempt());

        expect(cliente.response).toBe('Aguardando resposta');
    });

    it('pediu contato depois: o novo envio volta a aguardar resposta', () => {
        const existing = [
            makeCliente({ phone: '5511987654321', response: 'Pediu para entrar em contato depois' }),
        ];
        const [cliente] = applyTentativa(existing, attempt());

        expect(cliente.response).toBe('Aguardando resposta');
    });

    it('envio que deu certo apaga o motivo da falha anterior', () => {
        const first = applyTentativa(
            [],
            attempt({
                status: 'Sem contato',
                channel: 'Nenhum',
                hasWhatsApp: false,
                failureReason: 'Sem e-mail',
            }),
        );
        const [cliente] = applyTentativa(first, attempt());

        expect(cliente.failureReason).toBeUndefined();
    });

    it('cliente pendente (importado) vira contatado', () => {
        const imported = applyImportacao([], [{ name: 'Ana Lima', phone: '5511987654321' }], 'base.xlsx');
        const [cliente] = applyTentativa(imported, attempt());

        expect(cliente.status).toBe('WhatsApp enviado');
        expect(cliente.history.map(({ type }) => type)).toEqual(['importacao', 'whatsapp']);
    });

    it('mantém uma resposta positiva ao iniciar um novo contato', () => {
        const existing = [
            makeCliente({
                phone: '5511987654321',
                response: 'Interessado',
            }),
        ];

        const [cliente] = applyTentativa(existing, attempt());

        expect(cliente.response).toBe('Interessado');
    });
});

describe('applyImportacao', () => {
    it('ignora telefones já cadastrados', () => {
        const existing = [makeCliente({ phone: '5511987654321' })];
        const result = applyImportacao(
            existing,
            [
                { name: 'Repetido', phone: '5511987654321' },
                { name: 'Novo', phone: '5521912345678' },
            ],
            'base.xlsx',
        );

        expect(result).toHaveLength(2);
        expect(result[1]).toMatchObject({ name: 'Novo', status: 'Pendente' });
    });
});

describe('normalizeClientes (migração de dados antigos)', () => {
    it('troca "Fechou contrato" por "Encaminhado ao especialista"', () => {
        const [cliente] = normalizeClientes([
            { name: 'Ana', phone: '5511987654321', status: 'WhatsApp enviado', response: 'Fechou contrato' },
        ]);
        expect(cliente.response).toBe('Encaminhado ao especialista');
    });

    it('"Respondeu" vira "Interessado" (as duas respostas foram juntadas)', () => {
        const [cliente] = normalizeClientes([
            { name: 'Ana', phone: '5511987654321', status: 'WhatsApp enviado', response: 'Respondeu' },
        ]);
        expect(cliente.response).toBe('Interessado');
    });

    it('junta registros do mesmo telefone e recria o histórico', () => {
        const legacy = [
            {
                id: '1',
                createdAt: '2026-11-01T10:00:00.000Z',
                name: 'Ana',
                phone: '5511987654321',
                status: 'Sem contato',
            },
            {
                id: '2',
                createdAt: '2026-11-05T10:00:00.000Z',
                name: 'Ana Lima',
                phone: '5511987654321',
                status: 'WhatsApp enviado',
            },
            { name: 'Sem telefone válido', phone: '123' },
        ];

        const [cliente, ...rest] = normalizeClientes(legacy);

        expect(rest).toHaveLength(0);
        expect(cliente).toMatchObject({
            id: '1',
            name: 'Ana Lima',
            status: 'WhatsApp enviado',
            response: 'Aguardando resposta',
        });
        expect(cliente.createdAt).toBe('2026-11-01T10:00:00.000Z');
        expect(cliente.history.map(({ type }) => type)).toEqual(['cadastro', 'sem-contato', 'whatsapp']);
    });

    it('devolve lista vazia para dados inválidos', () => {
        expect(normalizeClientes(null)).toEqual([]);
        expect(normalizeClientes([null, 'inválido', { name: 'Sem telefone' }])).toEqual([]);
    });

    it('descarta eventos corrompidos sem perder o registro', () => {
        const [cliente] = normalizeClientes([
            {
                name: 'Ana',
                phone: '5511987654321',
                status: 'WhatsApp enviado',
                history: [
                    null,
                    { type: 'desconhecido' },
                    { id: 'ok', type: 'whatsapp', date: '2026-12-01', description: 'Enviado' },
                ],
            },
        ]);
        expect(cliente.history).toHaveLength(1);
        expect(cliente.history[0].description).toBe('Enviado');
    });

    it('descarta status, canal e resposta inválidos', () => {
        const [cliente] = normalizeClientes([
            {
                name: 'Ana',
                phone: '5511987654321',
                status: 'Status inválido',
                channel: 'Canal inválido',
                response: 'Resposta inválida',
            },
        ]);
        expect(cliente).toMatchObject({
            status: 'Sem contato',
            channel: 'Nenhum',
            response: undefined,
        });
    });
});

describe('getFilaPendentes', () => {
    it('lista só os pendentes, do mais antigo ao mais novo, sem os pulados', () => {
        const newer = makeCliente({ id: 'b', status: 'Pendente', createdAt: '2026-12-02T10:00:00.000Z' });
        const older = makeCliente({ id: 'a', status: 'Pendente', createdAt: '2026-12-01T10:00:00.000Z' });
        const skipped = makeCliente({ id: 'c', status: 'Pendente', createdAt: '2026-11-30T10:00:00.000Z' });
        const contacted = makeCliente({ id: 'd', status: 'WhatsApp enviado' });

        const queue = getFilaPendentes([newer, contacted, older, skipped], new Set(['c']));

        expect(queue.map(({ id }) => id)).toEqual(['a', 'b']);
    });
});

describe('cliente só com e-mail', () => {
    const byEmail = (overrides: Partial<TentativaContato> = {}) =>
        attempt({
            phone: undefined,
            email: 'ana@email.com',
            hasWhatsApp: false,
            channel: 'E-mail',
            status: 'E-mail enviado',
            message: '',
            ...overrides,
        });

    it('cria o cliente sem telefone', () => {
        const [cliente] = applyTentativa([], byEmail());

        expect(cliente.phone).toBeUndefined();
        expect(cliente.email).toBe('ana@email.com');
        expect(cliente.status).toBe('E-mail enviado');
    });

    it('não duplica: reconhece o mesmo e-mail, mesmo com maiúsculas', () => {
        const first = applyTentativa([], byEmail());
        const second = applyTentativa(first, byEmail({ email: 'ANA@Email.com' }));

        expect(second).toHaveLength(1);
        expect(second[0].history.filter(({ type }) => type === 'email')).toHaveLength(2);
    });

    it('junta o e-mail ao cliente que já tem telefone', () => {
        const existing = makeCliente({ phone: '5511987654321', email: 'ana@email.com' });

        const [updated, ...rest] = applyTentativa([existing], byEmail());

        expect(rest).toHaveLength(0);
        expect(updated.id).toBe(existing.id);
        expect(updated.phone).toBe('5511987654321');
    });

    it('descarta quem não tem telefone nem e-mail', () => {
        const clientes = normalizeClientes([
            { ...makeCliente({ name: 'Ana', email: 'ana@email.com' }), phone: undefined },
            { ...makeCliente({ name: 'Ana de novo', email: 'ANA@email.com' }), phone: undefined },
            { ...makeCliente({ name: 'Sem nada' }), phone: undefined, email: undefined },
        ]);

        expect(clientes).toHaveLength(1);
        expect(clientes[0].phone).toBeUndefined();
    });
});

describe('desbloquear cliente', () => {
    const evento = (type: EventoCliente['type'], date: string): EventoCliente => ({
        id: `${type}-${date}`,
        type,
        date,
        description: type,
    });

    it('volta ao status do último envio do histórico', () => {
        const cliente = makeCliente({
            history: [
                evento('email', '2026-01-01T10:00:00.000Z'),
                evento('whatsapp', '2026-02-01T10:00:00.000Z'),
                evento('bloqueio', '2026-03-01T10:00:00.000Z'),
            ],
        });
        expect(statusAoDesbloquear(cliente)).toBe('WhatsApp enviado');
    });

    it('sem envio registrado, volta a Pendente', () => {
        const cliente = makeCliente({ history: [evento('bloqueio', '2026-03-01T10:00:00.000Z')] });
        expect(statusAoDesbloquear(cliente)).toBe('Pendente');
    });
});

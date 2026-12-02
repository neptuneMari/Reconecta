import { describe, expect, it } from 'vitest';
import { makeRecord } from '../test/factories';
import type { ContactAttempt } from '../types/contact';
import { applyAttempt, applyImport, getPendingQueue, normalizeRecords } from './records';

const attempt = (overrides: Partial<ContactAttempt> = {}): ContactAttempt => ({
    name: 'Ana Lima',
    phone: '5511987654321',
    hasWhatsApp: true,
    channel: 'WhatsApp',
    status: 'WhatsApp enviado',
    message: 'Olá',
    ...overrides,
});

describe('applyAttempt', () => {
    it('cria o cliente com histórico e aguardando resposta', () => {
        const [record] = applyAttempt([], attempt(), '2026-12-01T12:00:00.000Z');

        expect(record.response).toBe('Aguardando resposta');
        expect(record.history.map(({ type }) => type)).toEqual(['cadastro', 'whatsapp']);
    });

    it('não duplica: atualiza o cliente que já tem o telefone', () => {
        const first = applyAttempt(
            [],
            attempt({ status: 'Sem contato', channel: 'Nenhum', hasWhatsApp: false }),
        );
        const second = applyAttempt(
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

    it('cliente pendente (importado) vira contatado', () => {
        const imported = applyImport([], [{ name: 'Ana Lima', phone: '5511987654321' }], 'base.xlsx');
        const [record] = applyAttempt(imported, attempt());

        expect(record.status).toBe('WhatsApp enviado');
        expect(record.history.map(({ type }) => type)).toEqual(['importacao', 'whatsapp']);
    });

    it('mantém uma resposta positiva ao iniciar um novo contato', () => {
        const existing = [
            makeRecord({
                phone: '5511987654321',
                response: 'Interessado',
            }),
        ];

        const [record] = applyAttempt(existing, attempt());

        expect(record.response).toBe('Interessado');
    });
});

describe('applyImport', () => {
    it('ignora telefones já cadastrados', () => {
        const existing = [makeRecord({ phone: '5511987654321' })];
        const result = applyImport(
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

describe('normalizeRecords (migração de dados antigos)', () => {
    it('"Fechou contrato" vira "Encaminhado ao especialista" (quem decide é o especialista)', () => {
        const [record] = normalizeRecords([
            { name: 'Ana', phone: '5511987654321', status: 'WhatsApp enviado', response: 'Fechou contrato' },
        ]);
        expect(record.response).toBe('Encaminhado ao especialista');
    });

    it('"Respondeu" vira "Interessado" (as duas respostas foram juntadas)', () => {
        const [record] = normalizeRecords([
            { name: 'Ana', phone: '5511987654321', status: 'WhatsApp enviado', response: 'Respondeu' },
        ]);
        expect(record.response).toBe('Interessado');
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

        const [record, ...rest] = normalizeRecords(legacy);

        expect(rest).toHaveLength(0);
        expect(record).toMatchObject({
            id: '1',
            name: 'Ana Lima',
            status: 'WhatsApp enviado',
            response: 'Aguardando resposta',
        });
        expect(record.createdAt).toBe('2026-11-01T10:00:00.000Z');
        expect(record.history.map(({ type }) => type)).toEqual(['cadastro', 'sem-contato', 'whatsapp']);
    });

    it('devolve lista vazia para dados inválidos', () => {
        expect(normalizeRecords(null)).toEqual([]);
        expect(normalizeRecords([null, 'inválido', { name: 'Sem telefone' }])).toEqual([]);
    });

    it('descarta eventos corrompidos sem perder o registro', () => {
        const [record] = normalizeRecords([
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
        expect(record.history).toHaveLength(1);
        expect(record.history[0].description).toBe('Enviado');
    });

    it('normaliza status, canal e resposta desconhecidos sem expor valores inválidos', () => {
        const [record] = normalizeRecords([
            {
                name: 'Ana',
                phone: '5511987654321',
                status: 'Status inválido',
                channel: 'Canal inválido',
                response: 'Resposta inválida',
            },
        ]);
        expect(record).toMatchObject({
            status: 'Sem contato',
            channel: 'Nenhum',
            response: undefined,
        });
    });
});

describe('getPendingQueue', () => {
    it('lista só os pendentes, do mais antigo ao mais novo, sem os pulados', () => {
        const newer = makeRecord({ id: 'b', status: 'Pendente', createdAt: '2026-12-02T10:00:00.000Z' });
        const older = makeRecord({ id: 'a', status: 'Pendente', createdAt: '2026-12-01T10:00:00.000Z' });
        const skipped = makeRecord({ id: 'c', status: 'Pendente', createdAt: '2026-11-30T10:00:00.000Z' });
        const contacted = makeRecord({ id: 'd', status: 'WhatsApp enviado' });

        const queue = getPendingQueue([newer, contacted, older, skipped], new Set(['c']));

        expect(queue.map(({ id }) => id)).toEqual(['a', 'b']);
    });
});

describe('cliente só com e-mail', () => {
    const byEmail = (overrides: Partial<ContactAttempt> = {}) =>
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
        const [record] = applyAttempt([], byEmail());

        expect(record.phone).toBeUndefined();
        expect(record.email).toBe('ana@email.com');
        expect(record.status).toBe('E-mail enviado');
    });

    it('não duplica: reconhece o mesmo e-mail, mesmo com maiúsculas', () => {
        const first = applyAttempt([], byEmail());
        const second = applyAttempt(first, byEmail({ email: 'ANA@Email.com' }));

        expect(second).toHaveLength(1);
        expect(second[0].history.filter(({ type }) => type === 'email')).toHaveLength(2);
    });

    it('se o e-mail já é de um cliente com telefone, entra no histórico dele sem apagar o telefone', () => {
        const existing = makeRecord({ phone: '5511987654321', email: 'ana@email.com' });

        const [updated, ...rest] = applyAttempt([existing], byEmail());

        expect(rest).toHaveLength(0);
        expect(updated.id).toBe(existing.id);
        expect(updated.phone).toBe('5511987654321');
    });

    it('normalizeRecords mantém quem só tem e-mail e descarta quem não tem nem telefone nem e-mail', () => {
        const records = normalizeRecords([
            { ...makeRecord({ name: 'Ana', email: 'ana@email.com' }), phone: undefined },
            { ...makeRecord({ name: 'Ana de novo', email: 'ANA@email.com' }), phone: undefined },
            { ...makeRecord({ name: 'Sem nada' }), phone: undefined, email: undefined },
        ]);

        expect(records).toHaveLength(1);
        expect(records[0].phone).toBeUndefined();
    });
});

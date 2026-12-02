import type { ContactRecord } from '../types/contact';

export const makeRecord = (overrides: Partial<ContactRecord> = {}): ContactRecord => {
    const createdAt = overrides.createdAt ?? '2026-12-01T17:00:00.000Z';

    return {
        id: crypto.randomUUID(),
        createdAt,
        updatedAt: createdAt,
        name: 'Cliente Teste',
        phone: '5511900000000',
        hasWhatsApp: true,
        channel: 'WhatsApp',
        status: 'WhatsApp enviado',
        response: 'Aguardando resposta',
        message: '',
        history: [],
        ...overrides,
    };
};

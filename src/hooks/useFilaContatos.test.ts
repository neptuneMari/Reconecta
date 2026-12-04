// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeCliente } from '../test/factories';
import { useFilaContatos } from './useFilaContatos';

const pending = [
    makeCliente({
        id: 'a',
        name: 'Ana',
        phone: '5511911111111',
        status: 'Pendente',
        createdAt: '2026-12-01T10:00:00.000Z',
    }),
    makeCliente({
        id: 'b',
        name: 'Bia',
        phone: '5511922222222',
        status: 'Pendente',
        createdAt: '2026-12-02T10:00:00.000Z',
    }),
];
const rules = { followUpDays: 3, maxFollowUps: 2 };

describe('useFilaContatos', () => {
    it('abre os pendentes do mais antigo ao mais novo e avisa quando acaba', () => {
        const onOpen = vi.fn();
        const { result } = renderHook(() => useFilaContatos(pending, rules, onOpen));

        act(() => result.current.start('pending'));
        expect(onOpen).toHaveBeenLastCalledWith({ name: 'Ana', phone: '5511911111111' });
        expect(result.current).toMatchObject({ position: 1, total: 2, remaining: 1 });

        act(() => result.current.advance());
        expect(onOpen).toHaveBeenLastCalledWith({ name: 'Bia', phone: '5511922222222' });
        expect(result.current).toMatchObject({ position: 2, total: 2, remaining: 0 });

        act(() => result.current.advance());
        expect(onOpen).toHaveBeenLastCalledWith(undefined);
        expect(result.current.queue).toBeNull();
        expect(result.current.finished).toEqual({ kind: 'pending', count: 2 });
    });

    it('sair da fila limpa tudo', () => {
        const { result } = renderHook(() => useFilaContatos(pending, rules, vi.fn()));

        act(() => result.current.start('pending'));
        act(() => result.current.stop());

        expect(result.current.queue).toBeNull();
        expect(result.current.finished).toBeNull();
    });
});

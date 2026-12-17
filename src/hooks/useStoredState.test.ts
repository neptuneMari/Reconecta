// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStorageFailure } from '../services/storageHealth';
import { useStoredState } from './useStoredState';

const KEY = 'teste:valor';
const parseNumber = (saved: string | null): number => (saved ? Number(JSON.parse(saved)) : 0);

describe('useStoredState', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it('começa com o valor salvo e grava cada mudança', () => {
        localStorage.setItem(KEY, '5');
        const { result } = renderHook(() => useStoredState(KEY, parseNumber));

        expect(result.current[0]).toBe(5);
        act(() => result.current[1](6));
        expect(localStorage.getItem(KEY)).toBe('6');
    });

    it('sincroniza consumidores montados na mesma aba', () => {
        const { result } = renderHook(() => ({
            first: useStoredState(KEY, parseNumber),
            second: useStoredState(KEY, parseNumber),
        }));
        act(() => result.current.first[1](7));
        expect(result.current.second[0]).toBe(7);
        expect(localStorage.getItem(KEY)).toBe('7');
    });

    it('recebe o que outra aba gravou, sem gravar de volta', () => {
        const { result } = renderHook(() => useStoredState(KEY, parseNumber));
        const setItem = vi.spyOn(Storage.prototype, 'setItem');

        localStorage.setItem(KEY, '42');
        setItem.mockClear();
        act(() => {
            window.dispatchEvent(
                new StorageEvent('storage', {
                    key: KEY,
                    newValue: '42',
                    storageArea: localStorage,
                }),
            );
        });

        expect(result.current[0]).toBe(42);
        expect(setItem).not.toHaveBeenCalled();
    });

    it('regrava o valor mesclado se outra aba tinha dados mais recentes', () => {
        localStorage.setItem(KEY, '5');
        const { result } = renderHook(() => useStoredState(KEY, parseNumber, Math.max));
        localStorage.setItem(KEY, '3');

        act(() => {
            window.dispatchEvent(
                new StorageEvent('storage', {
                    key: KEY,
                    newValue: '3',
                    storageArea: localStorage,
                }),
            );
        });

        expect(result.current[0]).toBe(5);
        expect(localStorage.getItem(KEY)).toBe('5');
    });

    it('avisa quando a gravação falha e quando volta', () => {
        const { result } = renderHook(() => ({
            stored: useStoredState(KEY, parseNumber),
            hasFailure: useStorageFailure(),
        }));
        expect(result.current.hasFailure).toBe(false);

        const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('cheio', 'QuotaExceededError');
        });
        act(() => result.current.stored[1](1));
        expect(result.current.hasFailure).toBe(true);
        expect(result.current.stored[0]).toBe(1);

        setItem.mockRestore();
        act(() => result.current.stored[1](2));
        expect(result.current.hasFailure).toBe(false);
        expect(localStorage.getItem(KEY)).toBe('2');
    });
});

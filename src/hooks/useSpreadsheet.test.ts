// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadHandle } from '../services/handleStorage';
import { supportsFileSystemAccess, writeSpreadsheet } from '../services/spreadsheet';
import { makeRecord } from '../test/factories';
import type { ContactRecord } from '../types/contact';
import { useSpreadsheet } from './useSpreadsheet';

const fakeHandle = { name: 'clientes.xlsx' } as FileSystemFileHandle;

vi.mock('../services/spreadsheet', () => ({
    supportsFileSystemAccess: vi.fn(() => false),
    pickNewSpreadsheet: vi.fn(async () => fakeHandle),
    pickExistingSpreadsheet: vi.fn(),
    readSpreadsheet: vi.fn(async () => []),
    writeSpreadsheet: vi.fn(),
    downloadSpreadsheet: vi.fn(),
}));

vi.mock('../services/handleStorage', () => ({
    saveHandle: vi.fn(async () => undefined),
    loadHandle: vi.fn(async () => undefined),
    clearHandle: vi.fn(async () => undefined),
    hasPermission: vi.fn(async () => true),
    requestPermission: vi.fn(async () => true),
}));

const write = vi.mocked(writeSpreadsheet);
const supports = vi.mocked(supportsFileSystemAccess);
const load = vi.mocked(loadHandle);

const deferredWrite = () => {
    let finish!: () => void;
    write.mockImplementationOnce(() => new Promise<void>((resolve) => (finish = resolve)));
    return () => act(async () => finish());
};

const list = (...names: string[]): ContactRecord[] => names.map((name) => makeRecord({ name }));

const setup = async () => {
    const hook = renderHook(({ records }) => useSpreadsheet({ records, onImport: () => undefined }), {
        initialProps: { records: list('A') },
    });
    await act(() => hook.result.current.connectNew());
    return hook;
};

describe('useSpreadsheet', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        write.mockReset();
        write.mockResolvedValue(undefined);
    });
    afterEach(() => {
        vi.useRealTimers();
        supports.mockReturnValue(false);
        load.mockClear();
    });

    it('junta mudanças seguidas em uma gravação só', async () => {
        const { result, rerender } = await setup();
        const latest = list('A', 'B', 'C');

        rerender({ records: list('A', 'B') });
        rerender({ records: latest });
        expect(result.current.status).toBe('saving');

        await act(() => vi.advanceTimersByTimeAsync(400));

        expect(write).toHaveBeenCalledTimes(1);
        expect(write).toHaveBeenCalledWith(fakeHandle, latest);
        expect(result.current.status).toBe('saved');
    });

    it('só começa uma gravação depois que a anterior termina', async () => {
        const { result, rerender } = await setup();
        const finishFirst = deferredWrite();

        await act(() => vi.advanceTimersByTimeAsync(400));
        expect(write).toHaveBeenCalledTimes(1);

        const latest = list('A', 'B');
        rerender({ records: latest });
        await act(() => vi.advanceTimersByTimeAsync(400));
        expect(write).toHaveBeenCalledTimes(1);
        expect(result.current.status).toBe('saving');

        await finishFirst();

        expect(write).toHaveBeenCalledTimes(2);
        expect(write).toHaveBeenLastCalledWith(fakeHandle, latest);
        expect(result.current.status).toBe('saved');
    });

    it('pula uma gravação que ficou velha enquanto esperava na fila', async () => {
        const { rerender } = await setup();
        const finishFirst = deferredWrite();
        await act(() => vi.advanceTimersByTimeAsync(400));

        rerender({ records: list('A', 'B') });
        await act(() => vi.advanceTimersByTimeAsync(400));
        const latest = list('A', 'B', 'C');
        rerender({ records: latest });
        await act(() => vi.advanceTimersByTimeAsync(400));

        await finishFirst();

        expect(write).toHaveBeenCalledTimes(2);
        expect(write).toHaveBeenLastCalledWith(fakeHandle, latest);
    });

    it('mostra erro quando a gravação falha', async () => {
        write.mockRejectedValueOnce(new Error('arquivo aberto no Excel'));
        const { result } = await setup();

        await act(() => vi.advanceTimersByTimeAsync(400));

        expect(result.current.status).toBe('error');
    });

    it('não grava a planilha enquanto os clientes ainda não carregaram', async () => {
        const hook = renderHook(
            ({ records, isReady }) => useSpreadsheet({ records, isReady, onImport: () => undefined }),
            { initialProps: { records: [] as ContactRecord[], isReady: false } },
        );
        await act(() => hook.result.current.connectNew());

        await act(() => vi.advanceTimersByTimeAsync(1000));
        expect(write).not.toHaveBeenCalled();

        const loaded = list('A', 'B');
        hook.rerender({ records: loaded, isReady: true });
        await act(() => vi.advanceTimersByTimeAsync(400));

        expect(write).toHaveBeenCalledTimes(1);
        expect(write).toHaveBeenCalledWith(fakeHandle, loaded);
    });

    it('só reconecta a planilha lembrada depois que os clientes carregaram', async () => {
        supports.mockReturnValue(true);
        load.mockResolvedValueOnce(fakeHandle);
        const onImport = vi.fn();

        const hook = renderHook(({ isReady }) => useSpreadsheet({ records: list('A'), isReady, onImport }), {
            initialProps: { isReady: false },
        });
        await act(() => vi.advanceTimersByTimeAsync(1000));
        expect(load).not.toHaveBeenCalled();

        hook.rerender({ isReady: true });
        await act(() => vi.advanceTimersByTimeAsync(0));

        expect(load).toHaveBeenCalledTimes(1);
        expect(onImport).toHaveBeenCalledTimes(1);
        expect(hook.result.current.fileName).toBe('clientes.xlsx');
    });
});

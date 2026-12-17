// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { migrateFeatureStorage } from './storageNames';
describe('migração de tarefas e modelos', () => {
    beforeEach(() => localStorage.clear());
    it('preserva os dados e não sobrescreve alterações novas', () => {
        localStorage.setItem('reconecta-tarefas-v1', '[1]');
        localStorage.setItem('reconecta-biblioteca-venngo-v1', '[2]');
        migrateFeatureStorage(localStorage, false);
        expect(localStorage.getItem('reconecta:tarefas-v1')).toBe('[1]');
        expect(localStorage.getItem('reconecta:biblioteca-venngo-v1')).toBe('[2]');
        localStorage.setItem('reconecta:tarefas-v1', '[3]');
        migrateFeatureStorage(localStorage, false);
        expect(localStorage.getItem('reconecta:tarefas-v1')).toBe('[3]');
    });
    it('não copia dados reais para a demonstração', () => {
        localStorage.setItem('reconecta-biblioteca-venngo-v1', '[2]');
        localStorage.setItem('reconecta-tarefas-v1-demo', '[4]');
        migrateFeatureStorage(localStorage, true);
        expect(localStorage.getItem('reconecta-demo:tarefas-v1')).toBe('[4]');
        expect(localStorage.getItem('reconecta-demo:biblioteca-venngo-v1')).toBeNull();
    });
});

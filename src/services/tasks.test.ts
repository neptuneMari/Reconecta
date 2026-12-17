import { describe, expect, it } from 'vitest';
import { parse } from './tasks';

describe('tarefas armazenadas', () => {
    it('preserva identificadores e completa campos antigos', () => {
        const [task] = parse('[{"id":"1","title":"Retorno","priority":"Normal"}]');
        expect(task).toMatchObject({
            id: '1',
            title: 'Retorno',
            priority: 'Média',
            category: 'Geral',
            done: false,
            subtasks: [],
        });
    });
    it('normaliza campos inválidos sem perder tarefas válidas', () => {
        const [task] = parse(
            '[null,{"id":"1","title":"Retorno","done":"false","date":null,"subtasks":[null,{"id":"s","title":"Ligar","done":true}]}]',
        );
        expect(task).toMatchObject({
            done: false,
            date: '',
            status: 'A fazer',
            subtasks: [{ id: 's', title: 'Ligar', done: true }],
        });
    });
    it('aceita leitura repetida sem criar novos identificadores', () => {
        const raw = '[{"id":"1","title":"Retorno"}]';
        expect(parse(raw)).toEqual(parse(raw));
    });
});

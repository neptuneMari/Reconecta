import type { Cliente } from '../types/cliente';

export const normalizarTag = (texto: string): string | undefined =>
    texto.replace(/\s+/g, ' ').trim() || undefined;

const chave = (tag: string) => tag.toLocaleLowerCase('pt-BR');

export const adicionarTag = (tags: string[] = [], texto: string): string[] => {
    const tag = normalizarTag(texto);
    if (!tag || tags.some((atual) => chave(atual) === chave(tag))) return tags;
    return [...tags, tag];
};

export const removerTag = (tags: string[] = [], tag: string): string[] =>
    tags.filter((atual) => chave(atual) !== chave(tag));

export const todasAsTags = (clientes: Cliente[]): { tag: string; total: number }[] => {
    const contagem = new Map<string, { tag: string; total: number }>();
    clientes.forEach(({ tags = [] }) =>
        tags.forEach((tag) => {
            const atual = contagem.get(chave(tag));
            contagem.set(chave(tag), { tag: atual?.tag ?? tag, total: (atual?.total ?? 0) + 1 });
        }),
    );
    return [...contagem.values()].toSorted(
        (a, b) => b.total - a.total || a.tag.localeCompare(b.tag, 'pt-BR'),
    );
};

export const temTag = ({ tags = [] }: Cliente, tag: string): boolean =>
    tags.some((atual) => chave(atual) === chave(tag));

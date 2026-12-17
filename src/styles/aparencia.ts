import { useSyncExternalStore } from 'react';
import { gravarItem, lerItem } from '../services/armazenamento';
import type { Tema } from './theme';

const CHAVE = 'reconecta:tema';
const ouvintes = new Set<() => void>();

const lerSalvo = (): Tema | undefined => {
    const salvo = lerItem(CHAVE);
    return salvo === 'claro' || salvo === 'escuro' ? salvo : undefined;
};

const preferenciaDoSistema = (): Tema =>
    typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
        ? 'escuro'
        : 'claro';

export const temaAtual = (): Tema =>
    document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro';

let iniciado = false;
const sincronizarTema = () => {
    document.documentElement.dataset.tema = lerSalvo() ?? preferenciaDoSistema();
    ouvintes.forEach((ouvir) => ouvir());
};

export const aplicarTemaInicial = () => {
    sincronizarTema();
    if (iniciado) return;
    iniciado = true;
    if (typeof matchMedia === 'function') {
        matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (!lerSalvo()) sincronizarTema();
        });
    }
    window.addEventListener('storage', (event) => {
        if (event.key === CHAVE || event.key === null) sincronizarTema();
    });
};

export const definirTema = (tema: Tema) => {
    document.documentElement.dataset.tema = tema;
    gravarItem(CHAVE, tema);
    ouvintes.forEach((ouvir) => ouvir());
};

export type PreferenciaTema = Tema | 'sistema';

export const preferenciaDeTema = (): PreferenciaTema => lerSalvo() ?? 'sistema';

export const definirPreferenciaTema = (preferencia: PreferenciaTema) => {
    if (preferencia !== 'sistema') return definirTema(preferencia);
    gravarItem(CHAVE, null);
    document.documentElement.dataset.tema = preferenciaDoSistema();
    ouvintes.forEach((ouvir) => ouvir());
};

const assinar = (ouvir: () => void) => {
    ouvintes.add(ouvir);
    return () => ouvintes.delete(ouvir);
};

export const usePreferenciaTema = () =>
    useSyncExternalStore(assinar, preferenciaDeTema, () => 'sistema' as PreferenciaTema);

export const useTema = (): [Tema, () => void] => {
    const tema = useSyncExternalStore(assinar, temaAtual, () => 'claro' as Tema);
    return [tema, () => definirTema(tema === 'escuro' ? 'claro' : 'escuro')];
};

export const resolverCor = (valor: string): string => {
    const par = /^light-dark\(\s*([^,]+),\s*([^)]+)\)$/.exec(valor.trim());
    if (par) return temaAtual() === 'escuro' ? par[2].trim() : par[1].trim();
    const match = /^var\((--[\w-]+)(?:,\s*([^)]+))?\)$/.exec(valor.trim());
    if (!match) return valor;
    const resolvido = getComputedStyle(document.documentElement).getPropertyValue(match[1]).trim();
    return resolvido || match[2] || valor;
};
